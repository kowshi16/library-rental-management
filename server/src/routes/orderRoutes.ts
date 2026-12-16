
import express from "express";

import {
    checkout,
    getMyOrders,
} from "../controllers/orderController";

import { protect } from "../middleware/authMiddleware";

const router = express.Router();

router.use(protect);

router.post("/checkout", checkout);
router.get("/my-orders", getMyOrders);

export default router;
