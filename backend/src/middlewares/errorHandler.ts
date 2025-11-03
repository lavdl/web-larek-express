import type { Request, Response, NextFunction } from 'express';

export interface IError {
  statusCode: number;
  message: string;
}

const errorHandler = (
  error: IError,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  const code = Number(error.statusCode) || 500;
  const isServerError = code >= 500;

  const responseMessage = isServerError
    ? 'Произошла внутренняя ошибка сервера'
    : error.message || 'Произошла ошибка';

  res.status(code).json({
    status: 'error',
    statusCode: code,
    message: responseMessage,
  });
};

export default errorHandler;
