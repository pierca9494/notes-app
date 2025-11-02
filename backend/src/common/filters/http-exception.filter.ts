import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | object = 'Internal server error';
    let error: string | undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      
      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
        const responseObj = exceptionResponse as Record<string, unknown>;
        message = responseObj.message || exception.message;
        error = responseObj.error as string | undefined;
      } else {
        message = exception.message;
      }
    } else if (exception instanceof Error) {
      // Handle database errors and other unhandled errors
      const errorMessage = exception.message;
      
      // Check for common database constraint violations
      if (errorMessage.includes('violates check constraint')) {
        status = HttpStatus.BAD_REQUEST;
        if (errorMessage.includes('CHK_notes_content_length')) {
          message = 'Content exceeds maximum length of 1,000 characters.';
        } else {
          message = 'Data validation failed: ' + (errorMessage.split('DETAIL:')[1]?.trim() || errorMessage);
        }
      } else if (errorMessage.includes('violates unique constraint')) {
        status = HttpStatus.CONFLICT;
        message = 'A record with this value already exists.';
      } else if (errorMessage.includes('value too long') || errorMessage.includes('value exceeds')) {
        status = HttpStatus.BAD_REQUEST;
        if (errorMessage.includes('varying(120)') || errorMessage.includes('character varying(120)')) {
          message = 'Title exceeds maximum length of 120 characters.';
        } else if (errorMessage.includes('varying(1000)') || errorMessage.includes('character varying(1000)')) {
          message = 'Content exceeds maximum length of 1,000 characters.';
        } else {
          message = 'Field exceeds maximum allowed length.';
        }
      } else if (errorMessage.includes('invalid input syntax')) {
        status = HttpStatus.BAD_REQUEST;
        message = 'Invalid data format provided.';
      } else if (errorMessage.includes('not-null constraint')) {
        status = HttpStatus.BAD_REQUEST;
        message = 'Required field is missing.';
      } else {
        // Log unexpected errors but don't expose internal details
        message = 'An unexpected error occurred. Please try again.';
      }
    }

    const errorResponse = {
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      message: Array.isArray(message) ? message : [message],
      ...(error && { error }),
    };

    response.status(status).json(errorResponse);
  }
}

