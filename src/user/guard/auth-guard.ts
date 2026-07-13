
import {
    CanActivate,
    ExecutionContext,
    Injectable,
    UnauthorizedException,
    ForbiddenException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { Roles } from '../decorator/roles.decorator';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../entities/user.entity';
import { Repository } from 'typeorm';
import { UserService } from '../user.service';

@Injectable()
export class AuthGuard implements CanActivate {
    constructor(
        private readonly userService: UserService,
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService,
        private readonly reflector: Reflector,
    ) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();
        const token = this.extractTokenFromHeader(request);
        const roles = this.reflector.get(Roles, context.getHandler());

        if (!token) {
            throw new UnauthorizedException('Token not found');
        }

        let payload;


        try {
            payload = await this.jwtService.verifyAsync(token, {
                secret: this.configService.get<string>('JWT_SECRET')
            });

            request['user'] = payload;
        } catch {
            throw new UnauthorizedException('Invalid or expired token');
        }
        const dbUser = await this.userService.findOne(payload.id);
        if (!dbUser || !dbUser.refreshToken) {
            throw new UnauthorizedException('Session expired. Please sign in again.');
        }
        if (!roles) {
            return true;
        }
        if (!payload.role || payload.role === "" || !roles.map(role => role.toLowerCase()).includes(payload.role.toLowerCase())) {
            throw new ForbiddenException("You don't have permission to access this resource");
        }

        return true;
    }

    // private extractTokenFromHeader(request: Request): string | undefined {
    //     const authHeader = request.headers['authorization'] || request.headers['Authorization'];
    //     const [type, token] = request.headers.authorization?.split(' ') ?? [];
    //     return type === 'Bearer' ? token : undefined;
    // }
    private extractTokenFromHeader(request: any): string | undefined {
        const authHeader = request.headers['authorization'] || request.headers['Authorization'];

        if (!authHeader) {
            return undefined;
        }

        const [type, token] = authHeader.split(' ');

        return type?.toLowerCase() === 'bearer' && token ? token : undefined;
    }
}