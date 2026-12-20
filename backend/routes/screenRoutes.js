import express from "express"

import { createScreen, getScreenById, getScreenByTheatre } from "../controllers/screenController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

// get screen by theatre 
router.get("/theatre/:theatreId", getScreenByTheatre);

// get screen by id
router.get("/:id", getScreenById);

router.post("/", protect, authorizeRoles("admin"), createScreen);

export default router;