import { Response } from 'express';

export const handleError = (res: Response, status: number, message: string, error?: any) => {
  return res.status(status).json({
    success: false,
    message,
    error: process.env.NODE_ENV === 'development' ? error : undefined,
  });
};