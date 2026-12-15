import mongoose, { Schema, Document } from "mongoose";

interface IRentalOrder extends Document {
    user: mongoose.Types.ObjectId;
    items: {
        book: mongoose.Types.ObjectId;
        format: string;
        quantity: number;
        rentalFee: number;
    }[];
    rentalDate: Date;
    dueDate: Date;
    totalFee: number;
}

const rentalOrderSchema = new Schema<IRentalOrder>(
    {
        user: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        items: [
            {
                book: {
                    type: Schema.Types.ObjectId,
                    ref: "Book",
                    required: true,
                },
                format: {
                    type: String,
                    required: true,
                    enum: ["Hardcover", "Paperback", "E-Book"],
                },
                quantity: {
                    type: Number,
                    required: true,
                    min: 1,
                },
                rentalFee: {
                    type: Number,
                    required: true,
                    min: 0,
                },
            },
        ],
        rentalDate: {
            type: Date,
            required: true,
            default: Date.now,
        },
        dueDate: {
            type: Date,
            required: true,
        },
        totalFee: {
            type: Number,
            required: true,
            min: 0,
        },
    },
    {
        timestamps: true,
    }
);

const RentalOrder = mongoose.model<IRentalOrder>(
    "RentalOrder",
    rentalOrderSchema
);

export default RentalOrder;