import User from "../models/User.js"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"

export const registerUser = async (req, res) => {
    try {
        const {name, email, password} = req.body;

        // check required feild
        if(!name || !email || !password){
            return res.status(400).json(
                {message: "Please provide all required fields"}
            )
        }

        // validate password length
        if(password.length < 8){
            return res.status(400).json({
                message: "Password must contain at least 8 characters"
            });
        }

        // check if user already exists
        const existinguser = await User.findOne({email});

        if(existinguser){
            return res.status(409).json({
                message: "User already exists"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // create user 
        const user = await User.create({
            name, 
            email, 
            password: hashedPassword
        });

        // send response 
        res.status(201).json({
            message: "User registered successfully",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        if(error.code === 11000){
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        res.status(500).json({
            message: "Registration failed",
            error: error.message
        });
    }
};

export const loginUser = async (req, res) => {
    try {
        const {email, password} = req.body;

        // check required fields
        if(!email || !password){
            return res.status(400).json({
                message : "Please provide email and password"
            });
        }

        //find user
        // password is select: false in our schema 
        //so explicitly include it 
        const user = await User.findOne({email})
            .select("+password");
        
        if(!user){
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        //compare password
        const isMatch = await bcrypt.compare(
            password, 
            user.password
        );

        if(!isMatch){
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // generate JWT 
        const token = jwt.sign(
            {
                userId: user._id
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || "1d"
            }
        );

        // send response 
        res.status(200).json({
            message: "Login successful",
            token,

            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Login failed",
            error: error.message
        })
    }
}