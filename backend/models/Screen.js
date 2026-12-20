import mongoose from "mongoose";

const screenSchema = new mongoose.Schema({
    theatre: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Theatre",
        required: true
    },
    name: {
        type: String, 
        required: true
    },
    totalSeats: {
        type: Number,
        required: true,
        min: 1
    }, 
    screenType: {
        type: String, 
        enum : ["2D", "3D", "IMAX", "4DX"],
        default: "2D"
    }
}, { 
    timestamps: true
});

const Screen = mongoose.model("Screen", screenSchema);

export default Screen;