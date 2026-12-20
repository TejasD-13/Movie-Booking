import Seat from "../models/Seats.js";
import Screen from "../models/Screen.js"

// generate seats 
export const generateSeats = async (req, res) => {
    try {
        
        const {screenId} = req.params;

        const screen = await Screen.findById(screenId);

        if(!screen){
            return res.status(404).json({
                message: "Screen not found"
            });
        }

        // Check if seats already exist
        const existingSeats = await Seat.countDocuments({
            screen: screenId
        });

        if (existingSeats > 0) {
            return res.status(400).json({
                message: "Seats already generated for this screen"
            });
        }

        const seats = [];
        const seatsPerRow = 10;

        const totalRow = Math.ceil(
            screen.totalSeats / seatsPerRow
        );

        for(let i=0; i<totalRow; i++){
            const row = String.fromCharCode(65+i);
            for(let j=1; i<=seatsPerRow; j++){
                if(seats.length >= screen.totalSeats){
                    break;
                }

                seats.push({
                    screen: screenId,
                    seatNumber: `${row}${j}`,
                    row: row,
                    seatType: "REGULAR"
                });
            }
        }

        await Seat.insertMany(seats);

        res.status(201).json({
            message: "Seats generated successfully",
            totalSeats: seats.length,
            seats
        });

    } catch (error) {
         res.status(500).json({
            message: "Failed to generate seats",
            error: error.message
        });
    }
}

export const getSeatByScreen = async (req, res) => {
    try {
        
        const {screenId} = req.params;

        const screen = await Screen.findById(screenId);

        if(!screen){
            return res.status(404).json({
                message: "Screen not found"
            });
        }

        const seats = await Seat.find({
            screen: screenId
        }).sort({row: 1, seatNumber: 1});

        res.status(200).json({
            message: "Seats fetched successfully",
            totalSeats: seats.length,
            seats
        })

    } catch (error) {
         res.status(500).json({
            message: "Failed to fetch seats",
            error: error.message
        });
    }
}