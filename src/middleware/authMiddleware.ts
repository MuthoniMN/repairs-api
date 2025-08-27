import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

interface DecodedToken {
    id: string;
}

const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
    const token = req.headers["authorization"]?.split(" ")[1]; // Bearer token

    if (!token) {
        return res.status(401).json({ error: "No token provided" });
    }

    jwt.verify(token, process.env.JWT_SECRET_KEY || 'fallback-access-secret', (err, decoded) => {
        if (err) {
            console.log(err);

            return res.status(403).json({ error: "Failed to authenticate token" });
        }

        if (decoded) {
            (req as any).user = {
                id: (decoded as DecodedToken).id,
                role: (decoded as any).role // Assuming role is also in the token
            };
        }
        next();
    });
};

export default authMiddleware;
