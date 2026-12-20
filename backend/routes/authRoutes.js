import express from "express";

import {
    registerUser,
    loginUser
} from "../controllers/authController.js"

import {protect} from "../middleware/authMiddleware.js"

const router = express.Router();

// register 
router.post("/register", registerUser);

// login 
router.post("/login", loginUser);

router.get("/me", protect, (req, res)=> {
    res.status(200).json({
        message: "User authenticated successfully",

        user: {
            id: req.user._id,
            name: req.user.name,
            email: req.user.email,
            role: req.user.role
        }
    })
})

export default router;