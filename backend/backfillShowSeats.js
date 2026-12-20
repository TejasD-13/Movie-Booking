import dotenv from "dotenv";
import connectDB from "./config/db.js";

import Show from "./models/Show.js";
import Seat from "./models/Seats.js";
import ShowSeat from "./models/ShowSeats.js";

dotenv.config();

const backfillShowSeats = async () => {
    try {
        await connectDB();

        const showId = "6b22788ea82fce1e44ce6078";

        const show = await Show.findById(showId);

        if (!show) {
            throw new Error("Show not found");
        }

        // Check whether records already exist
        const existingCount = await ShowSeat.countDocuments({
            show: showId
        });

        if (existingCount > 0) {
            console.log("Show seats already exist:", existingCount);
            return;
        }

        // Get physical seats
        const seats = await Seat.find({
            screen: show.screen
        });

        if (seats.length === 0) {
            throw new Error("No physical seats found");
        }

        // Generate show-specific seats
        const showSeats = seats.map((seat) => ({
            show: show._id,
            seat: seat._id,
            status: "AVAILABLE",
            price: show.basePrice
        }));

        await ShowSeat.insertMany(showSeats);

        console.log("Show seats generated successfully!");
        console.log("Total seats:", showSeats.length);

    } catch (error) {
        console.log("Error:", error.message);
    } finally {
        process.exit();
    }
};

backfillShowSeats();