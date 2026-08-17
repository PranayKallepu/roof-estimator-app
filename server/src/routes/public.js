import { Router } from "express";
import { getPublicConfig } from "../controllers/configController.js";
import { createEstimate } from "../controllers/estimateController.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

const router = Router();

router.get("/config", asyncHandler(getPublicConfig));
router.post("/estimate", asyncHandler(createEstimate));

export default router;
