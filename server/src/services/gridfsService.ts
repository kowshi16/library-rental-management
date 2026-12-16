import mongoose from "mongoose";
import { GridFSBucket } from "mongodb";

const BUCKET_NAME = "bookCovers";

const getBucket = (): GridFSBucket => {
    const db = mongoose.connection.db;

    if (!db) {
        throw new Error("Database connection is not established.");
    }

    return new GridFSBucket(db, {
        bucketName: BUCKET_NAME,
    });
};

export default getBucket;