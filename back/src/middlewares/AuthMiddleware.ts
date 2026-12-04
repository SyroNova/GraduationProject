import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import HttpError from '../shared/HttpError.js';

export interface AuthRequest extends Request {
    user?: {
        id: number;
        role: string;
    }
}

export const authMiddleware = (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    const authHeader = req.headers.authorization;

    if(!authHeader) {
        return res.status(401).json({ message: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as { id: number; role: string };
        if(!Number.isSafeInteger(decoded.id) || decoded.id <= 0){
            throw new HttpError("Invalid ID", 401)
        }
        req.user = decoded;
        next();
    } catch (err: any) {
        if(err.name === 'TokenExpiredError'){
            return res.status(401).json({
                message: "TOKEN_EXPIRED"
            })
        }
        console.error('Token verification failed:', err);
        return res.status(403).json({ message: 'Invalid token' });
    }
}