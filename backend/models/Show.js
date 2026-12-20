
import mongoose from "mongoose";

const showSchema = new mongoose.Schema({

    movie: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Movie",
        required: true
    },

    theatre: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Theatre",
        required: true
    },

    screen: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Screen",
        required: true
    },

    showDate: {
        type: Date,
        required: true
    },

    startTime: {
        type: Date,
        required: true
    },

    endTime: {
        type: Date,
        required: true
    },

    basePrice: {
        type: Number,
        required: true,
        min: 0
    },

    status: {
        type: String,
        enum: ["SCHEDULED", "CANCELLED", "COMPLETED"],
        default: "SCHEDULED"
    }

}, {
    timestamps: true
});

const Show = mongoose.model("Show", showSchema);

export default Show;