import Show from "../models/Show.js";
import Movie from "../models/Movie.js";
import Theatre from "../models/Theatre.js";
import Screen from "../models/Screen.js";
import Seat from "../models/Seats.js";
import ShowSeat from "../models/ShowSeats.js";

// create show 
export const createShow = async (req, res) => {
    try {
        
        const {
            movie, theatre, screen, showDate, startTime, endTime, basePrice
        } = req.body;

        // validate required feilds
        if(
            !movie || ! theatre || !screen || !showDate || !startTime || !endTime || !basePrice
        ){
            return res.status(400).json({
                message: "Please provide all required show details"
            });
        }

        // check movie
        const movieExists = await Movie.findOne({
            _id: movie,
            isActive: true
        });

        if(!movieExists) {
            return res.status(404).json({
                message: "Movie not found"
            });
        }

        // check theatre 
        const theatreExists = await Theatre.findOne({
            _id: theatre,
            isActive: true
        });

        if(!theatreExists){
            return res.status(404).json({
                message: "Theatre not found"
            });
        }

        // check screen
        const screenExists = await Screen.findOne({
            _id: screen,
            theatre: theatre
        });

        if(!screenExists){
            return res.status(404).json({
                message: "Screen does not belong to this theatre"
            });
        }

        // convert dates 
        const start = new Date(startTime);
        const end = new Date(endTime);

        if(
            isNaN(start.getTime()) || isNaN(end.getTime()) || start >= end
        ){
            return res.status(400).json({
                message: "Invalid show start or end time"
            });
        }

        // check wheather show is in the future
        if(start <= new Date()){
            return res.status(400).json({
                message: "Show must be scheduled in the future"
            });
        }

        // check overlapping show
        const overlappingShow = await Show.findOne({
            screen : screen,
            status: "SCHEDULED",
            startTime: {$lt: end},
            endTime: {$gt: start}
        });

        if(overlappingShow){
            return res.status(409).json({
                message: "Another show is already scheduled during this time"
            });
        }

        // get physical seat
        const seats = await Seat.find({
            screen: screen
        });

        if(seats.length === 0){
            return res.status(400).json({
                message: "No seats available for this screen. Generate seats first."
            });
        }

        const show = await Show.create({
            movie,
            theatre,
            screen,
            showDate,
            startTime: start,
            endTime: end,
            basePrice,
        });

       
        // Create availability records for every seat
        const showSeats = seats.map((seat) => ({
            show: show._id,
            seat: seat._id,
            status: "AVAILABLE",
            price: basePrice
        }));

        await ShowSeat.insertMany(showSeats);

        res.status(201).json({
            message: "Show created successfully",
            show,
            totalSeats : showSeats.length
        });


    } catch (error) {
        res.status(500).json({
            message: "Failed to create show",
            error: error.message
        });
    }
}

/// get all shows 
export const getAllShows = async (req, res) => {
    try {
        
        const shows = await Show.find({
            status: "SCHEDULED",
            startTime: {$gte: new Date()}
        })
            .populate("movie", "title genre language duration posterurl")
            .populate("theatre", "name city location")
            .populate("screen", "name screenType");

            res.status(200).json({
                message: "Shows fetched successfully",
                count: shows.length,
                shows
            });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch shows",
            error: error.message
        });
    }
}

// GET SHOW BY ID
export const getShowById = async (req, res) => {
    try {
        const { id } = req.params;

        const show = await Show.findById(id)
            .populate("movie")
            .populate("theatre")
            .populate("screen");

        if (!show) {
            return res.status(404).json({
                message: "Show not found"
            });
        }

        res.status(200).json({
            message: "Show fetched successfully",
            show
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch show",
            error: error.message
        });
    }
};

// get by name
export const getShowByMovie = async (req, res)=>{
    try {
        const {movieId} = req.params;

        const shows = await Show.find({
            movie: movieId,
            status: "SCHEDULED",
            startTime: {$gte: new Date()}
        })
            .populate("theatre", "name city location")
            .populate("screen", "name screenType")
            .sort({startTime: 1});

        res.status(200).json({
            message: "Shows fetched successfully",
            count: shows.length,
            shows
        })


    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch movie shows",
            error: error.message
        });
    }
}


// GET SHOWS BY THEATRE
export const getShowsByTheatre = async (req, res) => {
    try {
        const { theatreId } = req.params;

        const shows = await Show.find({
            theatre: theatreId,
            status: "SCHEDULED",
            startTime: { $gte: new Date() }
        })
            .populate("movie", "title genre language duration")
            .populate("screen", "name screenType")
            .sort({ startTime: 1 });

        res.status(200).json({
            message: "Shows fetched successfully",
            count: shows.length,
            shows
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch theatre shows",
            error: error.message
        });
    }
};

// update show status
export const updateShowStatus = async (req, res) => {
    try {
        
        const {id} = req.params;
        const {status} = req.body;

        const allowedStatus = [
            "SCHEDULED",
            "CANCELLED",
            "COMPLETED"
        ];

        if(!allowedStatus.includes(status)){
            return res.status(400).json({
                message: "Invalid show status"
            });
        }

        const show = await Show.findByIdAndUpdate(
            id, 
            {status},
            {
                new: true,
                runValidators: true
            }
        );

        if(!show){
            return res.status(404).json({
                message: "Show not found"
            });
        }

        res.status(200).json({
            message: "Show status updated successfully",
            show
        })

    } catch (error) {
         res.status(500).json({
            message: "Failed to update show status",
            error: error.message
        });
    }
}