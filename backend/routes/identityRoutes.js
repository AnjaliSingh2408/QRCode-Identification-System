import express from "express";
import identityController from "../controllers/identityController.js";

const router = express.Router();

router.post("/create", identityController.createIdentity);

export default router;
