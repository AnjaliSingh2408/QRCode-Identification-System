import verifyService from "../services/verifyService.js";
import cloudinary from "../config/cloudinary.js";
import QRCodeReader from "qrcode-reader";
import { Jimp } from "jimp";

// Convert cloudinary upload_stream → Promise
const uploadStream = (buffer) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            { folder: "qr_uploads" },
            (error, result) => {
                if (error) return reject(new Error(`Cloudinary Upload Failed: ${error.message}`));
                resolve(result.secure_url);
            }
        );
        stream.end(buffer);
    });
};

// Decode QR code from buffer
const decodeQR = (buffer) => {
    return new Promise(async (resolve, reject) => {
        try {
            const image = await Jimp.read(buffer);

            const qr = new QRCodeReader();

            qr.callback = (err, value) => {
                if (err || !value) return reject(new Error("Invalid QR code or Decoding Failed"));
                resolve(value.result); // decoded JWT string
            };

            qr.decode(image.bitmap);
        } catch (err) {
            reject(new Error("Unable to read image file"));
        }
    });
};


const verifyQRImage = async (req, res) => {
 // console.log("REQ.FILE:", req.file);

    if (!req.file) return res.status(400).json({ error: "QR image is required" });

    const { geoLat, geoLong } = req.body;

    let qrToken = null;
    let cloudinaryUrl = null;

    try {
        // Step 1 — Decode QR to extract token
        qrToken = await decodeQR(req.file.buffer);

        // Step 2 — Upload image to Cloudinary
        cloudinaryUrl = await uploadStream(req.file.buffer);

        // Step 3 — Full verification in service
        const response = await verifyService.verifyQRData(
            qrToken,
            geoLat,
            geoLong,
            cloudinaryUrl
        );

        return res.json(response);

    } catch (err) {
        console.error("Verification Error:", err.message);

        // Determine error message for API response
        let reason;

        if (err.message.includes("Cloudinary")) {
            reason = "IMAGE UPLOAD FAILED";
        } else if (err.message.includes("Invalid QR")) {
            reason = "INVALID OR UNREADABLE QR CODE";
        } else if (err.message.includes("Unable to read image")) {
            reason = "FILE IS NOT A VALID IMAGE";
        } else {
            reason = "SERVER ERROR";
        }

        // Even if decode fails, log failure (token = null)
        await verifyService.verifyQRData(
            qrToken,    // will be null
            geoLat,
            geoLong,
            cloudinaryUrl
        );

        return res.status(401).json({
            status: "ACCESS DENIED",
            reason
        });
    }
};

export default { verifyQRImage };
