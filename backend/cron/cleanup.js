import cron from "node-cron";
import pool from "../config/db.js";

cron.schedule("0 * * * *", async () => {
  await pool.query(`
    UPDATE users 
    SET is_active = false 
    WHERE qr_expires_at < NOW()
  `);

  console.log("⏳ Expired passes cleaned");
});
