import express from "express";

import {
    createMovie,
    getAllMovies,
    getMovieById,
    updateMovie,
    deleteMovie
} from "../controllers/movieController.js";

import {protect} from "../middleware/authMiddleware.js"
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

router.get("/", getAllMovies);
router.get("/:id", getMovieById);

// admin only 
router.post("/", protect, authorizeRoles("admin"), createMovie)
router.patch("/:id", protect, authorizeRoles("admin"), updateMovie)
router.delete("/:id", protect, authorizeRoles("admin"), deleteMovie)

export default router;
