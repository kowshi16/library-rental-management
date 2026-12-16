import { Request, Response } from "express";
import mongoose from "mongoose";
import { Readable } from "stream";
import getBucket from "../services/gridfsService";

export const uploadBookCover = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        if (!req.file) {
            res.status(400).json({
                success: false,
                message: "Please upload an image.",
            });
            return;
        }

        const bucket = getBucket();

        const uploadStream = bucket.openUploadStream(
            `${Date.now()}-${req.file.originalname}`,
            {
                metadata: {
                    originalName: req.file.originalname,
                    contentType: req.file.mimetype,
                },
            }
        );

        Readable.from(req.file.buffer).pipe(uploadStream);

        uploadStream.on("error", (error) => {
            console.error("Image upload failed:", error);

            if (!res.headersSent) {
                res.status(500).json({
                    success: false,
                    message: "Image upload failed.",
                });
            }
        });

        uploadStream.on("finish", () => {
            res.status(201).json({
                success: true,
                message: "Book cover uploaded successfully.",
                data: {
                    imageId: uploadStream.id,
                },
            });
        });
    } catch (error) {
        console.error("Image upload error:", error);

        res.status(500).json({
            success: false,
            message: "Failed to upload book cover.",
        });
    }
};

export const getBookCover = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const imageId = req.params.id;

        if (
            typeof imageId !== "string" ||
            !mongoose.Types.ObjectId.isValid(imageId)
        ) {
            res.status(400).json({
                success: false,
                message: "Invalid image ID.",
            });
            return;
        }

        const bucket = getBucket();

        const objectId = new mongoose.Types.ObjectId(imageId);

        const files = await bucket.find({ _id: objectId }).toArray();

        if (files.length === 0) {
            res.status(404).json({
                success: false,
                message: "Image not found.",
            });
            return;
        }

        const contentType = files[0].metadata?.contentType;

        res.setHeader(
            "Content-Type",
            typeof contentType === "string"
                ? contentType
                : "application/octet-stream"
        );

        bucket.openDownloadStream(objectId).pipe(res);
    } catch (error) {
        console.error("Image retrieval error:", error);

        if (!res.headersSent) {
            res.status(500).json({
                success: false,
                message: "Failed to retrieve image.",
            });
        }
    }
};