import { Request, Response, NextFunction } from 'express';

export const clientMiddleware = (req: Request, res: Response, next: NextFunction) => {
  if (req.user?.role !== 'client') {
    return res.status(403).json({ message: 'Acesso negado: apenas clientes podem acessar esta rota' });
  }
  next();
};