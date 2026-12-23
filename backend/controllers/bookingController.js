import Booking from "../models/Booking.js";
import Show from "../models/Show.js";
import ShowSeat from "../models/ShowSeats.js";
import crypto from "crypto";

// creating booking 
export const createBooking = async (req, res) => {
    try {
        const {showId, seatIds} = req.body;

        // validate show id
        if(!/^[0-9a-fA-F]{24}$/.test(showId || "")){
            return res.status(400).json({
                message: "Invalid show Id"
            });
        }

        // validate seat IDs
        if(!Array.isArray(seatIds) || seatIds.length === 0){
            return res.status(400).json({
                message: "Please provide selected seats"
            });
        }

        // prevent duplicate seats 
        if(new Set(seatIds).size !== seatIds.length){
            return res.status(400).json({
                message: "Duplicate seats are not allowed"
            });
        }

        console.log("Seat IDs:", seatIds);

seatIds.forEach(id => {
    console.log({
        id,
        length: id.length,
        isValid: /^[0-9a-fA-F]{24}$/.test(id)
    });
});

        // validate individual ids
        const validIds = seatIds.every(
            id => typeof id === "string" && /^[0-9a-fA-F]{24}$/.test(id)
        );

        console.log("validIds result:", validIds);

        if (!validIds) {
            return res.status(400).json({
                message: "Invalid seat ID"
            });
        }

        console.log("Seat ID validation passed");

        // check show
        const show = await Show.findById(showId);

        if(!show || show.status !== "SCHEDULED"){
            return res.status(404).json({
                message:  "Show not found or unavailable"
            });
        }

        // check wheather all seats are locked by this user 
        const lockedSeats = await ShowSeat.find({
            _id: {$in: seatIds},
            show: showId,
            status: "LOCKED",
            lockedBy: req.user._id,
            lockExpiresAt: {$gt: new Date()}
        });
        
        if(lockedSeats.length !== seatIds.length){
            return res.status(409).json({
                message: "Some seats are not locked by you or their locks have expired"
            });
        }

        // calculate total amount using database prices 
        const totalAmount = lockedSeats.reduce(
            (total, seat) => total + seat.price,
            0
        );

        // generate unique booking reference
        const bookingReference = 
            "MTB-" + crypto.randomBytes(6).toString("hex").toUpperCase();

        // create booking 
        const booking = await Booking.create({
            user: req.user._id,
            show: showId,
            seats: lockedSeats.map(seat => seat._id),
            totalAmount,
            status: "PENDING",
            bookingReference
        });

        res.status(201).json({
            message: "Booking created successfully",
            booking: {
                id: booking._id,
                bookingReference: booking.bookingReference,
                show: booking.show,
                seats: booking.seats,
                totalAmount: booking.totalAmount,
                status: booking.status
            }
        });
        
    } catch (error) {
        res.status(500).json({
            message: "Failed to create booking",
            error: error.message
        });
    }
}

