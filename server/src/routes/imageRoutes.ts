import express from "express";
import {
    uploadBookCover,
    getBookCover,
} from "../controllers/imageController";
import upload from "../middleware/uploadMiddleware";

const router = express.Router();

router.post("/upload", upload.single("cover"), uploadBookCover);
router.get("/:id", getBookCover);

export default router;