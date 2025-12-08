import pool from "../config/db.js";
import jwt from "jsonwebtoken";
import { SECRET_KEY } from "../config/jwt.js";

const verifyQRData = async (token, geoLat, geoLong, imageUrl) => {
  let userId = null;

  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    userId = decoded.id;

    const userResult = await pool.query("SELECT * FROM users WHERE id = $1", [userId]);
    const user = userResult.rows[0];

    if (!user || !user.is_active) throw new Error("ID Revoked / Inactive");

    if (new Date(user.qr_expires_at) < new Date()) throw new Error("QR Code Expired");

    await pool.query(
      `INSERT INTO verification_logs (user_id, status, geo_lat, geo_long, image_url)
       VALUES ($1, 'SUCCESS', $2, $3, $4)`,
      [userId, geoLat, geoLong, imageUrl]
    );

    return {
      status: "ACCESS GRANTED",
      userData: {
        name: user.name,
        role: user.role,
        email: user.email
      },
      imageUrl
    };

  } catch (err) {
    if (userId) {
      await pool.query(
        `INSERT INTO verification_logs (user_id, status, geo_lat, geo_long, image_url)
         VALUES ($1, 'FAILED', $2, $3, $4)`,
        [userId, geoLat, geoLong, imageUrl]
      );
    }

    let reason = err.message;
    if (reason === "jwt expired") reason = "QR Token Expired";

    return { status: "ACCESS DENIED", reason };
  }
};

export default { verifyQRData };
