import pool from "../config/db.js";
import jwt from "jsonwebtoken";
import { SECRET_KEY } from "../config/jwt.js";
import QRCode from "qrcode";
import cloudinary from "../config/cloudinary.js";

const createIdentity = async (name, role, email) => {
  try {
    // 1. Check if user already exists
    const existingUserRes = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email]
    );

    let user;

    // 2. QR expiry after 2 days
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 2);

    if (existingUserRes.rows.length > 0) {
      // ✅ User exists → UPDATE
      user = existingUserRes.rows[0];

      await pool.query(
        `UPDATE users 
         SET name=$1, role=$2, qr_expires_at=$3, is_active=true 
         WHERE email=$4`,
        [name, role, expiryDate, email]
      );

    } else {
      // ✅ New user → INSERT
      const newUserRes = await pool.query(
        `INSERT INTO users (name, role, email, is_active, qr_expires_at)
         VALUES ($1, $2, $3, true, $4)
         RETURNING *`,
        [name, role, email, expiryDate]
      );

      user = newUserRes.rows[0];
    }

    // 3. JWT for QR
    const token = jwt.sign(
      { id: user.id, role },
      SECRET_KEY,
      { expiresIn: "2d" }
    );

    // 4. Generate QR
    const qrDataURL = await QRCode.toDataURL(token);

    // 5. Upload to Cloudinary
    const uploadRes = await cloudinary.uploader.upload(qrDataURL, {
      folder: "qr_codes",
      public_id: `qr_${user.id}`,
      resource_type: "image",
      overwrite: true
    });

    const qrUrl = uploadRes.secure_url;

    // 6. Save QR URL
    await pool.query(
      "UPDATE users SET qr_url=$1 WHERE email=$2",
      [qrUrl, email]
    );

    // 7. Return
    return {
      success: true,
      user: { ...user, role, qr_url: qrUrl },
      token,
      qrUrl
    };

  } catch (error) {
    console.error("Identity service error:", error);
    throw error;
  }
};


export default { createIdentity };
