import mongoose from "mongoose";

const showSeatSchema = new mongoose.Schema({

    show: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Show",
        required: true
    },

    seat: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Seat",
        required: true
    },

    status: {
        type: String,
        enum: ["AVAILABLE", "LOCKED", "BOOKED"],
        default: "AVAILABLE"
    },

    price: {
        type: Number,
        required: true,
        min: 0
    },

    lockedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },

    lockExpiresAt: {
        type: Date,
        default: null
    }

}, {
    timestamps: true
});

// A physical seat can have only one record per show
showSeatSchema.index(
    { show: 1, seat: 1 },
    { unique: true }
);

const ShowSeat = mongoose.model("ShowSeat", showSeatSchema);

export default ShowSeat;