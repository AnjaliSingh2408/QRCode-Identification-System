import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import identityRoutes from './routes/identityRoutes.js';
import verifyRoutes from './routes/verifyRoutes.js';
import './cron/cleanup.js'; // auto-runs
import authRoutes from "./routes/authRoutes.js";

const app = express();

const PORT = 3000;
const HOST = "0.0.0.0";

app.use(cors());
app.use(express.json());

// Routes
app.use("/api/identity", identityRoutes);
app.use("/api/verify", verifyRoutes);
app.use("/api/auth", authRoutes);

app.listen(PORT, HOST, () => {
    console.log(`🚀 HQ Server running on ${PORT}`);
});

