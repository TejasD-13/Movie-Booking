import Show from "../models/Show.js";
import ShowSeat from "../models/ShowSeats.js";
import mongoose from "mongoose";

// get seat availability for a show 
export const getShowSeats = async (req, res) => {
    try {
        const {showId} = req.params;

        // validate show id
        if(!/^[0-9a-fA-F]{24}$/.test(showId)){
            return res.status(400).json({
                message: "Invalid show Id"
            });
        }

        // check wheather show exists
        const show = await Show.findById(showId);

        if(!show){
            return res.status(404).json({
                message: "Show not found"
            });
        }

        await ShowSeat.updateMany(
            {
                show: showId,
                status: "LOCKED",
                lockExpiresAt: {$lte: new Date()}
            },
            {
                $set: {
                    status: "AVAILABLE",
                    lockedBy: null,
                    lockExpiresAt: null
                }
            }
        )

        // get all seats belonging to this show
        const seats = await ShowSeat.find({
            show: showId
        })
            .populate("seat", "seatNumber row seatType");


    
        //sort seats by row and seat number
        seats.sort((a,b) => {
            if(a.seat.row !== b.seat.row){
                return a.seat.row.localCompare(b.seat.row);
            }

            return parseInt(a.seat.seatNumber.slice(1)) - 
                    parseInt(b.seat.seatNumber.slice(1));
        });

        // count seat status
        const available = seats.filter(
            seat => seat.status === "AVAILABLE"
        ).length;

        const booked = seats.filter(
            seat => seat.status === "BOOKED"
        ).length;

        const locked = seats.filter(
            seat => seat.status === "LOCKED"
        ).length;

        res.status(200).json({
            message: "Seat availablility fetched successfully",

            show: {
                id: show._id,
                movie: show.movie,
                startTime: show.startTime
            },
            summary: {
                totalSeats: seats.length,
                available,
                booked,
                locked
            },
            seats
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch seat availability",
            error: error.message
        });
    }
}

// select seats and calculate total price
export const selectSeats = async (req, res) => {
    try {
        
        const {showId} = req.params;
        const {seatIds} = req.body;

        // validate show id
        if(!/^[0-9a-fA-F]{24}$/.test(showId)){
            return res.status(400).json({
                message: "Invalid show id"
            });
        }

        // validates seatId
        if(!Array.isArray(seatIds) || seatIds.length === 0){
            return res.status(400).json({
                message: "Please select at least one seat"
            });
        }

        // prevent duplicates seat id
        if(new Set(seatIds).size !== seatIds.length){
            return res.status(400).json({
                message: "Duplicate seats are not allowed"
            });
        }

        console.log("Received seat IDs:", seatIds);

        seatIds.forEach(id => {
            console.log({
                id: id,
                length: id.length,
                valid: /^[0-9a-fA-F]{24}$/.test(id)
            });
        });

        // validate individual seat ids
        const validIds = seatIds.every(
            id => /^[0-9a-fA-F]{24}$/.test(id)
        );

        if(!validIds){
            return res.status(400).json({
                message: "Invalid seat ID"
            })
        }

        // check show
        const show = await Show.findById(showId);

        if(!show){
            return res.status(404).json({
                message: "Show not found"
            });
        }

        // find selected seats belonging to this show
        const selectedSeats = await ShowSeat.find({
            _id: {$in: seatIds},
            show: showId
        }).populate("seat", "seatNumber row seatType");

        // check wheather all requested seats were found 
        if(selectSeats.length !== seatIds.length){
             return res.status(400).json({
                message: "Some selected seats do not belong to this show"
            });
        }

        // check availability
       const unavailableSeats = selectedSeats.filter(
            seat => seat.status !== "AVAILABLE"
        );

        if(unavailableSeats.length > 0){
            return res.status(409).json({
                message: "Some selected seats are not available",
                unavailableSeats: unavailableSeats.map(
                    seat => seat.seat.seatNumber
                )
            });
        }

        // calculate total price
        const totalAmount = selectedSeats.reduce(
            (total, seat) => total + seat.price,
            0
        );

        res.status(200).json({
            message: "Seats selected successfully",
            showId,
            
            selectedSeats: selectedSeats.map(seat => ({
                showSeatId: seat._id,
                seatNumber: seat.seat.seatNumber,
                row: seat.seat.row,
                seatType: seat.seat.seatType,
                price: seat.price
            })),

            totalSeats: selectedSeats.length,
            totalAmount
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to select seats",
            error: error.message
        });
    }
}



// LOCK SELECTED SEATS
export const lockSeats = async (req, res) => {
    try {
        const { showId } = req.params;
        const { seatIds } = req.body;

        // Validate show ID
        if (!/^[0-9a-fA-F]{24}$/.test(showId)) {
            return res.status(400).json({
                message: "Invalid show ID"
            });
        }

        // Validate seat IDs
        if (!Array.isArray(seatIds) || seatIds.length === 0) {
            return res.status(400).json({
                message: "Please select seats"
            });
        }

        if (new Set(seatIds).size !== seatIds.length) {
            return res.status(400).json({
                message: "Duplicate seats are not allowed"
            });
        }

        const validIds = seatIds.every(
            id => /^[0-9a-fA-F]{24}$/.test(id)
        );

        if (!validIds) {
            return res.status(400).json({
                message: "Invalid seat ID"
            });
        }

        // Check show
        const show = await Show.findById(showId);

        if (!show) {
            return res.status(404).json({
                message: "Show not found"
            });
        }

        const lockedSeats = [];

        const lockExpiry = new Date(
            Date.now() + 10 * 60 * 1000
        );

        // Lock each seat atomically
        for (const seatId of seatIds) {

            const seat = await ShowSeat.findOneAndUpdate(
                {
                    _id: seatId,
                    show: showId,

                    $or: [
                        { status: "AVAILABLE" },
                        {
                            status: "LOCKED",
                            lockExpiresAt: { $lte: new Date() }
                        }
                    ]
                },
                {
                    $set: {
                        status: "LOCKED",
                        lockedBy: req.user._id,
                        lockExpiresAt: lockExpiry
                    }
                },
                {
                    new: true
                }
            );

            // If a seat cannot be locked, rollback earlier locks
            if (!seat) {

                if (lockedSeats.length > 0) {
                    await ShowSeat.updateMany(
                        {
                            _id: {
                                $in: lockedSeats.map(
                                    seat => seat._id
                                )
                            },
                            status: "LOCKED",
                            lockedBy: req.user._id
                        },
                        {
                            $set: {
                                status: "AVAILABLE",
                                lockedBy: null,
                                lockExpiresAt: null
                            }
                        }
                    );
                }

                return res.status(409).json({
                    message: "One or more seats are unavailable. Please select again."
                });
            }

            lockedSeats.push(seat);
        }

        res.status(200).json({
            message: "Seats locked successfully",
            showId,
            lockedBy: req.user._id,
            lockExpiresAt: lockExpiry,
            totalSeats: lockedSeats.length,
            seats: lockedSeats
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to lock seats",
            error: error.message
        });
    }
};