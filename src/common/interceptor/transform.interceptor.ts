import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { instanceToPlain } from 'class-transformer';
import { Reflector } from '@nestjs/core';

export interface Response<T> {
    status: number;
    message: string;
    data: T;
}

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, Response<T>> {
    constructor(private reflector: Reflector) { }

    intercept(context: ExecutionContext, next: CallHandler): Observable<Response<T>> {
        const response = context.switchToHttp().getResponse();
        const statusCode = response.statusCode;
        const customMessage = this.reflector.get<string>('response_message', context.getHandler());

        return next.handle().pipe(
            map(data => ({
                status: statusCode,
                message: customMessage || 'Request processed successfully',
                data: instanceToPlain(data) as T,
            })),
        );
    }
}