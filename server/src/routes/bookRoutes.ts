import express from "express";
import {
    getBooks,
    getBookById,
} from "../controllers/bookController";

const router = express.Router();

// GET /api/books - Retrieve all books
router.get("/", getBooks);

// GET /api/books/:id - Retrieve a book by ID
router.get("/:id", getBookById);

export default router;