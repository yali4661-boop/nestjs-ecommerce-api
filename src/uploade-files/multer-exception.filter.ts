import { ExceptionFilter, Catch, ArgumentsHost, BadRequestException } from '@nestjs/common';
import { Response } from 'express';

@Catch()
export class MulterExceptionFilter implements ExceptionFilter {
    catch(exception: any, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const response = ctx.getResponse<Response>();

        if (exception.code === 'LIMIT_FILE_COUNT' || exception.message?.includes('Unexpected field')) {
            return response.status(400).json({
                statusCode: 400,
                error: 'Bad Request',
                message: 'Invalid file count',
            });
        }

        const status = exception.getStatus ? exception.getStatus() : 500;
        response.status(status).json(exception.getResponse ? exception.getResponse() : exception);
    }
}