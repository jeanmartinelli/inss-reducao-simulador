import express from "express";
import { salvarLead } from "../controllers/leadController.js";

const router = express.Router();
router.post("/", salvarLead);

export default router;
