import { Router } from "express";
import {
  getAdminConfig,
  updateConfig,
  getLeads,
} from "../controllers/adminController.js";
import { requireOwnerAuth } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

const router = Router();

router.use(requireOwnerAuth);

router.get("/config", asyncHandler(getAdminConfig));
router.put("/config", asyncHandler(updateConfig));
router.get("/leads", asyncHandler(getLeads));

export default router;
