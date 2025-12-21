import { OAuth2Client } from "google-auth-library";
import jwt from "jsonwebtoken";
import pool from "../config/db.js";
import { SECRET_KEY } from "../config/jwt.js";

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const ALLOWED_ROLES = [
  "Admin",
  "Security Officer",
  "Gate Operator",
  "Employee",
  "Visitor",
  "Supervisor"
];


export const googleAuth = async (req, res) => {
  try {
    const { idToken, role } = req.body;

    if (!ALLOWED_ROLES.includes(role)) {
      return res.status(400).json({ message: "Invalid role selected" });
    }

    if (!idToken || !role) {
      return res.status(400).json({ message: "Missing token or role" });
    }

    // 1️⃣ Verify Google ID Token
    const ticket = await client.verifyIdToken({
      idToken,
      audience: process.env.GOOGLE_CLIENT_ID,
    });

    const payload = ticket.getPayload();
    const { email, name } = payload;

    // 2️⃣ Check user exists
    let userRes = await pool.query(
      "SELECT * FROM users WHERE email=$1",
      [email]
    );

    let user;

    if (userRes.rows.length === 0) {
      // create user
      const insertRes = await pool.query(
        `INSERT INTO users (name, email, role, is_active)
         VALUES ($1, $2, $3, true)
         RETURNING *`,
        [name, email, role]
      );
      user = insertRes.rows[0];
    } else {
      // update role
      await pool.query(
        "UPDATE users SET role=$1 WHERE email=$2",
        [role, email]
      );
      user = userRes.rows[0];
    }

    // 3️⃣ Create JWT for app
    const appToken = jwt.sign(
      { id: user.id, email: user.email, role },
      SECRET_KEY,
      { expiresIn: "7d" }
    );

    // 4️⃣ Send token
    res.json({
      success: true,
      token: appToken,
      user: {
        id: user.id,
        email: user.email,
        role,
      },
    });

  } catch (err) {
    console.error("Google auth error:", err);
    res.status(400).json({ message: "Google signup failed" });
  }
};
export default { googleAuth };