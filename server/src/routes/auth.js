import { Router } from "express";
import { login, logout, me } from "../controllers/authController.js";
import { requireOwnerAuth } from "../middleware/auth.js";
import { asyncHandler } from "../middleware/asyncHandler.js";

const router = Router();

router.post("/login", asyncHandler(login));
router.post("/logout", asyncHandler(logout));
router.get("/me", requireOwnerAuth, asyncHandler(me));

export default router;
