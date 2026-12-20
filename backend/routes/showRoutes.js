import express from "express";

import {
    createShow, 
    getAllShows,
    getShowById,
    getShowByMovie,
    getShowsByTheatre,
    updateShowStatus
} from "../controllers/showController.js"

import { protect } from "../middleware/authMiddleware.js";
import { authorizeRoles } from "../middleware/roleMiddleware.js";

const router = express.Router();

// public routes
router.get("/", getAllShows);

router.get("/movie/:movieId", getShowByMovie);
router.get("/theatre/:theatreId", getShowsByTheatre);

router.get("/:id", getShowById);

//Admin routes
router.post("/",
    protect,
    authorizeRoles("admin"),
    createShow
);

router.patch("/:id/status", protect, authorizeRoles("admin"), updateShowStatus);

export default router;