import express from "express";

import {
    getShowSeats,
    selectSeats,
    lockSeats
} from "../controllers/showSeatController.js";

import {protect} from "../middleware/authMiddleware.js";


const router = express.Router();

router.get("/show/:showId", getShowSeats);

router.post("/show/:showId/select", selectSeats);

router.post("/show/:showId/lock", protect, lockSeats);

export default router;