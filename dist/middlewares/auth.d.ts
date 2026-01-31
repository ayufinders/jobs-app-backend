import { Request, Response, NextFunction } from 'express';
import { IUserDoc } from '../types/models.js';
declare global {
    namespace Express {
        interface Request {
            user?: IUserDoc;
        }
    }
}
export declare const authMiddleware: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const roleGuard: (...allowedRoles: string[]) => (req: Request, res: Response, next: NextFunction) => void;
export declare const optionalAuth: (req: Request, _res: Response, next: NextFunction) => Promise<void>;
//# sourceMappingURL=auth.d.ts.map