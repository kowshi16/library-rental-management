import mongoose, { Schema, Document } from "mongoose";

interface ICart extends Document {
    user: mongoose.Types.ObjectId;
    items: {
        _id?: mongoose.Types.ObjectId;
        book: mongoose.Types.ObjectId;
        format: string;
        quantity: number;
    }[];
}

const cartSchema = new Schema<ICart>(
    {
        user: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true,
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
            },
        ],
    },
    {
        timestamps: true,
    }
);

const Cart = mongoose.model<ICart>("Cart", cartSchema);

export default Cart;