import pool from "../config/db.js";
import jwt from "jsonwebtoken";
import { SECRET_KEY } from "../config/jwt.js";
import QRCode from "qrcode";
import cloudinary from "../config/cloudinary.js";

const createIdentity = async (name, role, email) => {
  try {
    // 1. QR expiry after 2 days
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 2);

    // 2. Insert user
    const newUser = await pool.query(
      "INSERT INTO users (name, role, email, is_active, qr_expires_at) VALUES ($1, $2, $3, true, $4) RETURNING *",
      [name, role, email, expiryDate]
    );

    const user = newUser.rows[0];

    // 3. Create JWT token for QR
    const token = jwt.sign(
      { id: user.id, role: user.role },
      SECRET_KEY,
      { expiresIn: "2d" }
    );

    // 4. Generate QR as Base64 Data URL
    const qrDataURL = await QRCode.toDataURL(token);

    // 5. Upload QR to Cloudinary (IMPORTANT: resource_type: "image")
    const uploadRes = await cloudinary.uploader.upload(qrDataURL, {
      folder: "qr_codes",
      public_id: `qr_${user.id}`,
      resource_type: "image" // REQUIRED FOR DATA URL UPLOAD
    });

    const qrUrl = uploadRes.secure_url;

    // 6. Save QR URL in DB
    await pool.query(
      "UPDATE users SET qr_url = $1 WHERE id = $2",
      [qrUrl, user.id]
    );

    // 7. Final Return
    return {
      success: true,
      user: { ...user, qr_url: qrUrl },
      token,
      qrUrl,
    };

  } catch (error) {
    console.error("Identity service error:", error);
    return { success: false, message: "Identity creation failed" };
  }
};

export default { createIdentity };
