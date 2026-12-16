import express from "express";
import bookRoutes from "./routes/bookRoutes";
import imageRoutes from "./routes/imageRoutes";
import authRoutes from "./routes/authRoutes";
import cartRoutes from "./routes/cartRoutes";
import orderRoutes from "./routes/orderRoutes";
import { protect, AuthRequest } from "./middleware/authMiddleware";
import cors from "cors";

const app = express();

app.use(cors({
    origin: "http://localhost:5173",
}));

// Middleware
app.use(express.json());

// Routes
app.use("/api/books", bookRoutes);
app.use("/api/images", imageRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);

// Health check endpoint
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Library Rental API is running!",
    });
});

app.get("/api/auth/profile", protect, (req: AuthRequest, res) => {
    res.status(200).json({
        success: true,
        message: "Authenticated successfully.",
        userId: req.user?.id,
    });
});

export default app;