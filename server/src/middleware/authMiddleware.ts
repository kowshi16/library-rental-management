
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export interface AuthRequest extends Request {
    user?: {
        id: string;
    };
}

interface JwtPayload {
    id: string;
}

export const protect = (
    req: AuthRequest,
    res: Response,
    next: NextFunction
): void => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            res.status(401).json({
                success: false,
                message: "Not authorized. Please log in.",
            });
            return;
        }

        const token = authHeader.split(" ")[1];

        const secret = process.env.JWT_SECRET;

        if (!secret) {
            throw new Error("JWT_SECRET is not configured.");
        }

        const decoded = jwt.verify(token, secret) as JwtPayload;

        if (typeof decoded.id !== "string") {
            res.status(401).json({
                success: false,
                message: "Invalid authentication token.",
            });
            return;
        }

        req.user = {
            id: decoded.id,
        };

        next();
    } catch (error) {
        res.status(401).json({
            success: false,
            message: "Invalid or expired token.",
        });
    }
};
