import express from "express";
import multer from "multer";
import verifyController from "../controllers/verifyController.js";

const router = express.Router();

// USE MEMORY STORAGE, NOT DISK
const storage = multer.memoryStorage();
const upload = multer({ storage });

router.post(
  "/qr-image",
  upload.single("qrImage"),
  verifyController.verifyQRImage
);

export default router;
