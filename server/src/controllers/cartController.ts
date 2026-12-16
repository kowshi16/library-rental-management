
import { Response } from "express";
import mongoose from "mongoose";
import Cart from "../models/Cart";
import Book from "../models/Book";
import { AuthRequest } from "../middleware/authMiddleware";

// GET USER CART
export const getCart = async (
    req: AuthRequest,
    res: Response
): Promise<void> => {
    try {
        const cart = await Cart.findOne({
            user: req.user!.id,
        }).populate("items.book");

        res.status(200).json({
            success: true,
            data: cart || {
                items: [],
            },
        });
    } catch (error) {
        console.error("Get cart error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve cart.",
        });
    }
};

// ADD BOOK TO CART
export const addToCart = async (
    req: AuthRequest,
    res: Response
): Promise<void> => {
    try {
        const { bookId, format, quantity } = req.body;

        if (
            typeof bookId !== "string" ||
            !mongoose.Types.ObjectId.isValid(bookId) ||
            typeof format !== "string" ||
            !Number.isInteger(quantity) ||
            quantity < 1
        ) {
            res.status(400).json({
                success: false,
                message: "Invalid book, format or quantity.",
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

        const selectedFormat = book.formats.find(
            (item) => item.format === format
        );

        if (!selectedFormat) {
            res.status(400).json({
                success: false,
                message: "Selected format is not available for this book.",
            });
            return;
        }

        if (selectedFormat.availableCopies < quantity) {
            res.status(400).json({
                success: false,
                message: "Requested quantity exceeds available copies.",
            });
            return;
        }

        let cart = await Cart.findOne({
            user: req.user!.id,
        });

        if (!cart) {
            cart = new Cart({
                user: req.user!.id,
                items: [],
            });
        }

        const existingItem = cart.items.find(
            (item) =>
                item.book.toString() === bookId &&
                item.format === format
        );

        const newQuantity =
            (existingItem?.quantity || 0) + quantity;

        if (newQuantity > selectedFormat.availableCopies) {
            res.status(400).json({
                success: false,
                message: "Total cart quantity exceeds available copies.",
            });
            return;
        }

        if (existingItem) {
            existingItem.quantity = newQuantity;
        } else {
            cart.items.push({
                book: new mongoose.Types.ObjectId(bookId),
                format,
                quantity,
            });
        }

        await cart.save();

        const populatedCart = await Cart.findById(cart._id)
            .populate("items.book");

        res.status(200).json({
            success: true,
            message: "Book added to cart.",
            data: populatedCart,
        });
    } catch (error) {
        console.error("Add to cart error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to add book to cart.",
        });
    }
};

// UPDATE CART ITEM QUANTITY
export const updateCartItem = async (
    req: AuthRequest,
    res: Response
): Promise<void> => {
    try {
        const { quantity } = req.body;
        const { itemId } = req.params;

        if (
            typeof itemId !== "string" ||
            !mongoose.Types.ObjectId.isValid(itemId) ||
            !Number.isInteger(quantity) ||
            quantity < 1
        ) {
            res.status(400).json({
                success: false,
                message: "Invalid cart item ID or quantity.",
            });
            return;
        }

        const cart = await Cart.findOne({
            user: req.user!.id,
        });

        if (!cart) {
            res.status(404).json({
                success: false,
                message: "Cart not found.",
            });
            return;
        }

        const item = cart.items.find(
            (cartItem) => cartItem._id?.toString() === itemId
        );

        if (!item) {
            res.status(404).json({
                success: false,
                message: "Cart item not found.",
            });
            return;
        }

        const book = await Book.findById(item.book);

        if (!book) {
            res.status(404).json({
                success: false,
                message: "Book not found.",
            });
            return;
        }

        const selectedFormat = book.formats.find(
            (format) => format.format === item.format
        );

        if (
            !selectedFormat ||
            quantity > selectedFormat.availableCopies
        ) {
            res.status(400).json({
                success: false,
                message: "Requested quantity is not available.",
            });
            return;
        }

        item.quantity = quantity;

        await cart.save();

        res.status(200).json({
            success: true,
            message: "Cart quantity updated.",
            data: cart,
        });
    } catch (error) {
        console.error("Update cart error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to update cart.",
        });
    }
};

// REMOVE ITEM FROM CART
export const removeFromCart = async (
    req: AuthRequest,
    res: Response
): Promise<void> => {
    try {
        const { itemId } = req.params;

        if (
            typeof itemId !== "string" ||
            !mongoose.Types.ObjectId.isValid(itemId)
        ) {
            res.status(400).json({
                success: false,
                message: "Invalid cart item ID.",
            });
            return;
        }

        const cart = await Cart.findOne({
            user: req.user!.id,
        });

        if (!cart) {
            res.status(404).json({
                success: false,
                message: "Cart not found.",
            });
            return;
        }

        const originalLength = cart.items.length;

        cart.items = cart.items.filter(
            (item) => item._id?.toString() !== itemId
        );

        if (cart.items.length === originalLength) {
            res.status(404).json({
                success: false,
                message: "Cart item not found.",
            });
            return;
        }

        await cart.save();

        res.status(200).json({
            success: true,
            message: "Item removed from cart.",
            data: cart,
        });
    } catch (error) {
        console.error("Remove cart item error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to remove cart item.",
        });
    }
};
