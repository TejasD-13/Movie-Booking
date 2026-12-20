import express from "express";
import { generateSeats, getSeatByScreen } from "../controllers/seatController.js";

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

// generate seats - admin only
router.post(
    "/generate/:screenId",
    protect,
    authorizeRoles("admin"),
    generateSeats
);

router.get("/screen/:screenId", getSeatByScreen);

export default router;