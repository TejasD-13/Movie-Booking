import mongoose from "mongoose";

const movieSchema = mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },

    description: {
        type: String, 
        required: true
    }, 
    genre: {
        type: [String],
        required: true
    },
    duration: {
        type: Number,
        required: true,
        min: 1
    },
    language: {
        type: String,
        required: true
    },
    releaseDate: {
        type: Date,
        required: true
    },
    posterUrl: {
        type: String,
        default: ""
    },
    certificate: {
        type: String,
        default: "U"
    },

    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

const Movie = mongoose.model("Movie", movieSchema);
export default Movie;