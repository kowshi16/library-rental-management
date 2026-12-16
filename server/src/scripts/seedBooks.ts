import dotenv from "dotenv";
import mongoose from "mongoose";
import Book from "../models/Book";
import connectDB from "../config/db";

dotenv.config();

const seedBooks = async (): Promise<void> => {
    try {
        await connectDB();

        console.log("Connected to database. Starting book seeding...");

        const books = [
            // FICTION
            {
                title: "The Alchemist",
                author: "Paulo Coelho",
                description: "A young shepherd travels in search of his personal legend.",
                category: "Fiction",
                formats: [
                    { format: "Paperback", availableCopies: 8 },
                    { format: "Hardcover", availableCopies: 4 },
                ],
            },
            {
                title: "Pride and Prejudice",
                author: "Jane Austen",
                description: "A classic novel about love, family, and social expectations.",
                category: "Fiction",
                formats: [
                    { format: "Paperback", availableCopies: 6 },
                    { format: "E-Book", availableCopies: 10 },
                ],
            },
            {
                title: "The Great Gatsby",
                author: "F. Scott Fitzgerald",
                description: "A story exploring wealth, ambition, and the American Dream.",
                category: "Fiction",
                formats: [
                    { format: "Paperback", availableCopies: 7 },
                    { format: "Hardcover", availableCopies: 3 },
                ],
            },
            {
                title: "1984",
                author: "George Orwell",
                description: "A dystopian novel about surveillance and totalitarianism.",
                category: "Fiction",
                formats: [
                    { format: "Paperback", availableCopies: 9 },
                    { format: "E-Book", availableCopies: 12 },
                ],
            },
            {
                title: "To Kill a Mockingbird",
                author: "Harper Lee",
                description: "A novel exploring justice, morality, and childhood.",
                category: "Fiction",
                formats: [
                    { format: "Paperback", availableCopies: 5 },
                    { format: "Hardcover", availableCopies: 4 },
                ],
            },

            // NON-FICTION
            {
                title: "Atomic Habits",
                author: "James Clear",
                description: "A practical guide to building good habits.",
                category: "Non-Fiction",
                formats: [
                    { format: "Paperback", availableCopies: 10 },
                    { format: "Hardcover", availableCopies: 5 },
                ],
            },
            {
                title: "Sapiens",
                author: "Yuval Noah Harari",
                description: "An exploration of human history and civilization.",
                category: "Non-Fiction",
                formats: [
                    { format: "Paperback", availableCopies: 6 },
                    { format: "E-Book", availableCopies: 10 },
                ],
            },
            {
                title: "Educated",
                author: "Tara Westover",
                description: "A memoir about education and personal growth.",
                category: "Non-Fiction",
                formats: [
                    { format: "Paperback", availableCopies: 5 },
                    { format: "Hardcover", availableCopies: 3 },
                ],
            },
            {
                title: "Thinking, Fast and Slow",
                author: "Daniel Kahneman",
                description: "An introduction to two systems of human thinking.",
                category: "Non-Fiction",
                formats: [
                    { format: "Paperback", availableCopies: 7 },
                    { format: "E-Book", availableCopies: 8 },
                ],
            },
            {
                title: "The Power of Habit",
                author: "Charles Duhigg",
                description: "An explanation of how habits work and how they change.",
                category: "Non-Fiction",
                formats: [
                    { format: "Paperback", availableCopies: 6 },
                    { format: "Hardcover", availableCopies: 4 },
                ],
            },

            // ACADEMIC
            {
                title: "Clean Code",
                author: "Robert C. Martin",
                description: "Principles and practices for writing maintainable software.",
                category: "Academic",
                formats: [
                    { format: "Paperback", availableCopies: 5 },
                    { format: "Hardcover", availableCopies: 3 },
                ],
            },
            {
                title: "Introduction to Algorithms",
                author: "Thomas H. Cormen",
                description: "A comprehensive textbook covering algorithms and analysis.",
                category: "Academic",
                formats: [
                    { format: "Hardcover", availableCopies: 4 },
                    { format: "E-Book", availableCopies: 10 },
                ],
            },
            {
                title: "Computer Networking",
                author: "Andrew S. Tanenbaum",
                description: "A textbook covering computer networking concepts.",
                category: "Academic",
                formats: [
                    { format: "Paperback", availableCopies: 6 },
                    { format: "Hardcover", availableCopies: 2 },
                ],
            },
            {
                title: "Database System Concepts",
                author: "Abraham Silberschatz",
                description: "A textbook covering database design and management.",
                category: "Academic",
                formats: [
                    { format: "Paperback", availableCopies: 5 },
                    { format: "E-Book", availableCopies: 9 },
                ],
            },
            {
                title: "Operating System Concepts",
                author: "Abraham Silberschatz",
                description: "An introduction to operating system design and principles.",
                category: "Academic",
                formats: [
                    { format: "Hardcover", availableCopies: 3 },
                    { format: "E-Book", availableCopies: 8 },
                ],
            },

            // COMICS
            {
                title: "The Amazing Spider-Man",
                author: "Stan Lee",
                description: "A comic featuring the adventures of Spider-Man.",
                category: "Comics",
                formats: [
                    { format: "Paperback", availableCopies: 8 },
                    { format: "Hardcover", availableCopies: 3 },
                ],
            },
            {
                title: "Batman: Year One",
                author: "Frank Miller",
                description: "A comic exploring the early days of Batman.",
                category: "Comics",
                formats: [
                    { format: "Paperback", availableCopies: 6 },
                    { format: "Hardcover", availableCopies: 4 },
                ],
            },
            {
                title: "Watchmen",
                author: "Alan Moore",
                description: "A graphic novel exploring superheroes and society.",
                category: "Comics",
                formats: [
                    { format: "Paperback", availableCopies: 5 },
                    { format: "E-Book", availableCopies: 10 },
                ],
            },
            {
                title: "Superman: Red Son",
                author: "Mark Millar",
                description: "An alternate-universe story featuring Superman.",
                category: "Comics",
                formats: [
                    { format: "Paperback", availableCopies: 7 },
                    { format: "Hardcover", availableCopies: 2 },
                ],
            },
            {
                title: "Maus",
                author: "Art Spiegelman",
                description: "A graphic novel exploring history and family.",
                category: "Comics",
                formats: [
                    { format: "Paperback", availableCopies: 4 },
                    { format: "E-Book", availableCopies: 8 },
                ],
            },
        ];

        await Book.deleteMany({});
        console.log("Existing books deleted.");

        const insertedBooks = await Book.insertMany(books);
        console.log(`${insertedBooks.length} books inserted successfully.`);

    } catch (error) {
        console.error("Error seeding books:", error);
    } finally {
        if (mongoose.connection.readyState !== 0) {
            await mongoose.connection.close();
            console.log("Database connection closed.");
        }
    }
};

seedBooks();