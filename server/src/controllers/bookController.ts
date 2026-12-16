import { Request, Response } from "express";
import mongoose from "mongoose";
import Book from "../models/Book";

export const getBooks = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 10;

        const search = req.query.search as string;
        const category = req.query.category as string;
        const format = req.query.format as string;
        const available = req.query.available as string;

        const searchFilter: Record<string, any> = {};

        if (search) {
            searchFilter.$or = [
                { title: { $regex: search, $options: "i" } },
                { author: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } },
            ];
        }

        if (category) {
            searchFilter.category = category;
        }

        if (format || available === "true") {
            const formatFilter: Record<string, any> = {};

            if (format) {
                formatFilter.format = format;
            }

            if (available === "true") {
                formatFilter.availableCopies = { $gt: 0 };
            }

            searchFilter.formats = {
                $elemMatch: formatFilter,
            };
        }

        const skip = (page - 1) * limit;
        const books = await Book.find(searchFilter)
            .skip(skip)
            .limit(limit);

        const totalBooks = await Book.countDocuments(searchFilter);
        const totalPages = Math.ceil(totalBooks / limit);

        res.status(200).json({
            success: true,
            count: books.length,
            totalBooks,
            totalPages,
            currentPage: page,
            data: books,
        });
    } catch (error) {
        console.error("Error fetching books:", error);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve books.",
        });
    }
};

export const getBookById = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const bookId = req.params.id;

        if (typeof bookId !== "string" || !mongoose.Types.ObjectId.isValid(bookId)) {
            res.status(400).json({
                success: false,
                message: "Invalid book ID.",
            });
            return;
        }

        const book = await Book.findById(bookId);

        if (!book) {
            res.status(404).json({
                success: false,
                message: "Book not found.",
            });
            return;
        }

        res.status(200).json({
            success: true,
            data: book,
        });
    } catch (error) {
        console.error("Error fetching book:", error);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve book.",
        });
    }
};