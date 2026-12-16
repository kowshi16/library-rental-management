
import express from "express";

import {
    getCart,
    addToCart,
    updateCartItem,
    removeFromCart,
} from "../controllers/cartController";

import { protect } from "../middleware/authMiddleware";

const router = express.Router();

router.use(protect);

router.get("/", getCart);
router.post("/add", addToCart);
router.put("/update/:itemId", updateCartItem);
router.delete("/remove/:itemId", removeFromCart);

export default router;
