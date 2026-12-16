
import { Request, Response } from "express";
import mongoose from "mongoose";
import User from "../models/User";
import sendRentalConfirmation from "../services/emailService";

import Cart from "../models/Cart";
import Book from "../models/Book";
import RentalOrder from "../models/RentalOrder";
import { AuthRequest } from "../middleware/authMiddleware";

import {
    RENTAL_FEES,
    RENTAL_DURATION_DAYS,
} from "../config/rentalConfig";

class CheckoutError extends Error {
    statusCode: number;

    constructor(message: string, statusCode: number) {
        super(message);
        this.statusCode = statusCode;
    }
}

// CHECKOUT
export const checkout = async (
    req: AuthRequest,
    res: Response
): Promise<void> => {
    const session = await mongoose.startSession();

    try {
        let createdOrder: any = null;

        await session.withTransaction(async () => {
            const cart = await Cart.findOne({
                user: req.user!.id,
            }).session(session);

            if (!cart || cart.items.length === 0) {
                throw new CheckoutError("Your cart is empty.", 400);
            }

            const orderItems = [];

            for (const item of cart.items) {
                const book = await Book.findById(item.book).session(session);

                if (!book) {
                    throw new CheckoutError(
                        "A book in your cart no longer exists.",
                        404
                    );
                }

                const selectedFormat = book.formats.find(
                    (format) => format.format === item.format
                );

                if (!selectedFormat) {
                    throw new CheckoutError(
                        `The format ${item.format} is unavailable for ${book.title}.`,
                        400
                    );
                }

                if (selectedFormat.availableCopies < item.quantity) {
                    throw new CheckoutError(
                        `Not enough copies available for ${book.title}.`,
                        400
                    );
                }

                const rentalFee = RENTAL_FEES[item.format];

                if (rentalFee === undefined) {
                    throw new CheckoutError(
                        "Invalid rental format.",
                        400
                    );
                }

                selectedFormat.availableCopies -= item.quantity;

                await book.save({ session });

                orderItems.push({
                    book: book._id,
                    format: item.format,
                    quantity: item.quantity,
                    rentalFee,
                });
            }

            const rentalDate = new Date();

            const dueDate = new Date(rentalDate);
            dueDate.setDate(
                dueDate.getDate() + RENTAL_DURATION_DAYS
            );

            const totalFee = orderItems.reduce(
                (total, item) =>
                    total + item.rentalFee * item.quantity,
                0
            );

            const [order] = await RentalOrder.create(
                [
                    {
                        user: req.user!.id,
                        items: orderItems,
                        rentalDate,
                        dueDate,
                        totalFee,
                    },
                ],
                { session }
            );

            cart.items = [];

            await cart.save({ session });

            createdOrder = order;
        });

        const user = await User.findById(req.user!.id);

        if (user) {
            try {
                await sendRentalConfirmation({
                    name: user.name,
                    email: user.email,
                    orderId: createdOrder._id.toString(),
                    totalFee: createdOrder.totalFee,
                    rentalDate: createdOrder.rentalDate,
                    dueDate: createdOrder.dueDate,
                    items: await Promise.all(
                        createdOrder.items.map(async (item: any) => {
                            const book = await Book.findById(item.book);

                            return {
                                title: book?.title || "Unknown Book",
                                format: item.format,
                                quantity: item.quantity,
                                rentalFee: item.rentalFee,
                            };
                        })
                    ),
                });
            } catch (emailError) {
                console.error("Rental confirmation email failed:", emailError);
            }
        }

        res.status(201).json({
            success: true,
            message: "Checkout completed successfully.",
            data: createdOrder,
        });
    } catch (error) {
        console.error("Checkout error:", error);

        if (error instanceof CheckoutError) {
            res.status(error.statusCode).json({
                success: false,
                message: error.message,
            });
            return;
        }

        res.status(500).json({
            success: false,
            message: "Checkout failed. Please try again.",
        });
    } finally {
        await session.endSession();
    }
};

// GET USER RENTAL ORDERS
export const getMyOrders = async (
    req: AuthRequest,
    res: Response
): Promise<void> => {
    try {
        const orders = await RentalOrder.find({
            user: req.user!.id,
        })
            .populate("items.book")
            .sort({ rentalDate: -1 });

        res.status(200).json({
            success: true,
            count: orders.length,
            data: orders,
        });
    } catch (error) {
        console.error("Get orders error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve rental orders.",
        });
    }
};
