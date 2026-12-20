import Screen from "../models/Screen.js"
import Theatre from "../models/Theatre.js"

// create screen
export const createScreen = async (req, res) => {
    try {
        
        const {theatre, name, totalSeats, screenType }= req.body;

        if(!theatre || !name || !totalSeats || !screenType) {
            return res.status(400).json({
                message: "Please provide all required feilds"
            });
        }

        const theatreExists = await Theatre.findOne({
            _id: theatre,
            isActive: true
        });

        if(!theatreExists){
            return res.status(404).json({
                message: "Theatre not found or inactive"
            });
        }

        const screen = await Screen.create({
            theatre,
            name, 
            totalSeats,
            screenType
        });

        res.status(201).json({
            message: "Screen created successfully",
            screen
        })

    } catch (error) {
         res.status(500).json({
            message: "Failed to create screen",
            error: error.message
        });
    }
}

export const getScreenByTheatre = async (req, res)=> {
    try {
        const {theatreId} = req.params;

        const theatreExists = await Theatre.findOne({
            _id: theatreId,
            isActive: true
        })

        if(!theatreExists){
            return res.status(404).json({
                message: "Theatre not found"
            });
        }

        const screen = await Screen.find({
            theatre: theatreId
        }).populate("theatre", "name city location");

        res.status(200).json({
            message: "Screens fetched successfully",
            screen
        })

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch screens",
            error: error.message
        });
    }
}

export const getScreenById = async (req, res) =>{
    try {
        const {id} = req.params;

        const screen = await Screen.findById(id)
            .populate("theatre", "name city location address");

        if(!screen){
            return res.status(404).json({
                message: "Screen not found"
            });
        }

        res.status(200).json({
            message: "Screen fetched successfully",
            screen
        });
        
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch screen",
            error: error.message
        })
    }
}