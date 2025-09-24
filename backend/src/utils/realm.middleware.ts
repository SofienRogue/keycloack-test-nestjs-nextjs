import { Injectable, NestMiddleware, BadRequestException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { ClsService } from 'nestjs-cls';

@Injectable()
export class RealmMiddleware implements NestMiddleware {
    constructor(private readonly cls: ClsService) {}

    use(req: Request, res: Response, next: NextFunction) {
        const realm = req.headers['x-realm'] as string;
        console.log("edsfsdfsd", realm);
        if (!realm) {
            throw new BadRequestException('x-realm header is required');
        }

        // Validate realm format if needed
        if (!this.isValidRealm(realm)) {
            throw new BadRequestException('Invalid realm format');
        }

        this.cls.set('realm', realm);
        next();
    }

    private isValidRealm(realm: string): boolean {
        // Add any realm validation logic here
        // For example: only allow alphanumeric, hyphens, underscores
        return /^[a-zA-Z0-9_-]+$/.test(realm);
    }
}