import Movie from "../models/Movie.js"

export const createMovie = async (req, res) => {
    try {
        const {
            title,
            description,
            genre,
            duration,
            language,
            releaseDate,
            posterUrl,
            certificate
        } = req.body;

        if(
            !title || !description || !genre || !duration || !language || !releaseDate
        ){
            return res.status(400).json({
                message: "Please provide all required movie details"
            });
        }

        if(!Array.isArray(genre) || genre.length === 0){
            return res.status(400).json({
                message: "Genre must be a non-empty array"
            })
        }

        const movie = await Movie.create({
            title,
            description,
            genre,
            duration,
            language,
            releaseDate,
            posterUrl,
            certificate
        });

        res.status(201).json({
            message: "Movie created successfully",
            movie
        })
    } catch (error) {
        res.status(500).json({
            message: "Failed to create movie",
            error: error.message
        });
    }
}

export const getAllMovies = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            search, 
            genre,
            language
        } = req.query;

        const pageNumber = Math.max(1, Number(page));
        const limitNumber = Math.min(50, Math.max(1, Number(limit)));

        const filter = {
            isActive: true
        };

        if (search){
            filter.title = {
                $regex: search,
                $options: "i"
            };
        }

        if(genre){
            filter.genre = {
                $in: [genre]
            };
        }

        if(language){
            filter.language = language;
        }

        const skip = (pageNumber - 1) * limitNumber;

        const movies = await Movie.find(filter)
            .sort({createdAt: -1})
            .skip(skip)
            .limit(limitNumber);

        const totalMovies = await Movie.countDocuments(filter);

        res.status(200).json({
            message: "Movies fetched successfully",
            pagination: {
                totalMovies, 
                currentPage: pageNumber,
                totalPages: Math.ceil(totalMovies / limitNumber),
                pageSize: limitNumber
            },
            movies
        })

    } catch (error) {
         res.status(500).json({
            message: "Failed to fetch movies",
            error: error.message
        });
    }
}

// get movie by id 
export const getMovieById = async (req, res) => {
    try {
        const {id} = req.params;
        
        const movie = await Movie.findOne({
            _id: id,
            isActive: true
        });

        if(!movie){
            return res.status(404).json({
                message: "Movie not found"
            });
        }

        res.status(200).json({
            message: "Movie fetched successfully",
            movie
        })
    } catch (error) {
         res.status(500).json({
            message: "Failed to fetch movie",
            error: error.message
        });
    }
}

// upade movie 
export const updateMovie = async (req, res) => {
    try {
        const {id} = req.params;

        const allowedFeilds = [
            "title",
            "description", 
            "genre",
            "duration",
            "language",
            "releaseDate",
            "posterUrl",
            "certificate"
        ];

        const update= {};

        for(const field of allowedFeilds){
            if(req.body[field] !== undefined){
                updates[field] = req.body[field];
            }
        }

        if(Object.keys(updates).length === 0){
            return res.status(400).json({
                message: "No valid fields provided for update"
            });
        }

        const movie = await Movie.findOneAndUpdate(
            {_id: id, isActive: true},
            updates,
            {
                new: true,
                runValidators: true
            }
        )

        if(!movie){
            return res.status(404).json({
                message: "Movie not found"
            })
        }

        res.status(200).json({
            message : "Movie updated successfully",
            movie
        })

    } catch (error) {
         res.status(500).json({
            message: "Failed to update movie",
            error: error.message
        });
    }
}

export const deleteMovie  = async (req, res) => {
    try {
        const {id} = req.params;

        const movie = await Movie.findOneAndUpdate(
            {_id: id, isActive: true},
             {isActive : false},
             {new: true}
        );

        if(!movie){
            return res.status(404).json({
                message: "Movie not found"
            })
        }

         res.status(200).json({
            message: "Movie deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to delete movie",
            error: error.message
        });
    }
}