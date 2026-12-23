import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import movieRoutes from "./routes/movieRoutes.js"
import theatreRoutes from "./routes/theatreRoutes.js";
import screenRoutes from "./routes/screenRoutes.js";
import seatRoutes from "./routes/seatRoutes.js";
import showRoutes from "./routes/showRoutes.js"
import showSeatRoutes from "./routes/showSeatRoutes.js";
import bookingRoutes from "./routes/bookingRoutes.js";

dotenv.config();

const app = express();

app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/movies", movieRoutes);
app.use("/api/theatres", theatreRoutes);
app.use("/api/screens", screenRoutes);
app.use("/api/seats", seatRoutes);
app.use("/api/shows", showRoutes);
app.use("/api/show-seats", showSeatRoutes);
app.use("/api/bookings", bookingRoutes);

app.get("/", (req, res) => {
    res.status(200).json({
        message: "Movie Ticket Booking Api is running"
    })
})

const startServer = async () => {
    await connectDB();

    const PORT = process.env.PORT || 5000;
    
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    })
}

startServer();

