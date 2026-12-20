import express, { Router } from "express";

import {
    createTheatre, 
    getAllTheatres,
    getTheatreById
} from "../controllers/theatreController.js"

import {protect} from "../middleware/authMiddleware.js"
import {authorizeRoles} from "../middleware/roleMiddleware.js";

const router = express.Router();

router.get("/", getAllTheatres)
router.get("/:id", getTheatreById)

router.post("/", protect, authorizeRoles("admin"), createTheatre);

export default router;