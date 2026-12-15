import mongoose, { Schema, Document } from "mongoose";

interface IBook extends Document {
    title: string;
    author: string;
    description: string;
    category: string;
    formats: {
        format: string;
        availableCopies: number;
    }[];
    coverImageId?: mongoose.Types.ObjectId;
}

const bookSchema = new Schema<IBook>(
    {
        title: {
            type: String,
            required: true,
            trim: true,
        },
        author: {
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
            required: true,
        },
        category: {
            type: String,
            required: true,
            enum: ["Fiction", "Non-Fiction", "Academic", "Comics"],
        },
        formats: [
            {
                format: {
                    type: String,
                    required: true,
                    enum: ["Hardcover", "Paperback", "E-Book"],
                },
                availableCopies: {
                    type: Number,
                    required: true,
                    min: 0,
                },
            },
        ],
        coverImageId: {
            type: Schema.Types.ObjectId,
            required: false,
        },
    },
    {
        timestamps: true,
    }
);

const Book = mongoose.model<IBook>("Book", bookSchema);

export default Book;