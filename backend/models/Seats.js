import mongoose from "mongoose";

const seatSchema = new mongoose.Schema({
    screen : {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Screen",
        required: true
    },
    seatNumber: {
        type: String, 
        required: true
    },
    row: {
        type: String,
        required: true
    },
    seatType: {
        type: String, 
        enum : ["REGULAR", "PREMIUM", "RECLINER"],
        default: "REGULAR"
    }
}, {
    timestamps: true
});

seatSchema.index(
    {screen: 1, seatNumber: 1},
    {unique: true}
);

const Seat = mongoose.model("Seat", seatSchema);

export default Seat;