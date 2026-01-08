import { JwtPayload } from 'jsonwebtoken';

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload & {
        id: number;
        role: 'admin' | 'client'; // restringe ao union type correto
      };
    }
  }
}