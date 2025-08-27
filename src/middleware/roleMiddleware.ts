import type { Request, Response, NextFunction } from "express";

export interface AuthRequest {
    user?: {
        id: string;
        role: string;
    } & Request;
}

const roleMiddleware = (roles: string[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const userRole = (req as AuthRequest).user?.role as string; // Get user role from request

        if (!roles.includes(userRole)) {
            return res.status(403).json({ error: "Access denied" });
        }

        next();
    };
};

export default roleMiddleware;
