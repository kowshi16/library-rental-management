import express from "express";

const app = express();

// Middleware
app.use(express.json());

// Health check endpoint
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Library Rental API is running!",
    });
});

export default app;