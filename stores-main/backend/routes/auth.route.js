import express from "express";
const router = express.Router();

import {
  login,
  signup,
  logout,
  refreshToken,
  getProfile,
} from "../controllers/auth.controller.js";
import { updateProfile, updateAddress, changePassword } from "../controllers/auth.controller.js";

import { protectRoute } from "../middleware/auth.middleware.js";

router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout);

router.post("/refresh-token", refreshToken);

// return current user profile
router.get("/profile", protectRoute, getProfile);

// protected routes for profile management
router.put("/profile", protectRoute, updateProfile);
router.put("/address", protectRoute, updateAddress);
router.put("/change-password", protectRoute, changePassword);

export default router;
