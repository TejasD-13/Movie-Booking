import Theatre from "../models/Theatre.js";

// create theatre
export const createTheatre = async (req, res) => {
    try {
        
        const {name, location, city, address} = req.body;

        if(!name || !location || !city || !address){
            return res.status(400).json({
                message: "Please provide all theatre details"
            });
        }

        const theatre = await Theatre.create({
            name, 
            location, 
            city,
            address
        });

        res.status(201).json({
            message: "Theatre created successfully",
            theatre
        })

    } catch (error) {
        res.status(500).json({
            message: "Failed to create theatre",
            error: error.message
        });
    }
}

// get all theatres 
export const getAllTheatres = async (req, res) => {
    try {
        const theatres = await Theatre.find({
            isActive: true
        });

        res.status(200).json({
            message: "Theatre fetching successful",
            theatres
        })
    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch theatre",
            error: error.message
        });
    }
}

export const getTheatreById = async (req, res) => {
    try {
        
        const {id} = req.params;

        const theatre = await Theatre.findOne({
            _id: id,
            isActive: true
        });

        if(!theatre){
            return res.status(404).json({
                message: "Theatre not found"
            });
        }

        res.status(200).json({
            message: "Theatre fetched successfully",
            theatre
        });

    } catch (error) {
         res.status(500).json({
            message: "Failed to fetch theatre",
            error: error.message
        });
    }
}