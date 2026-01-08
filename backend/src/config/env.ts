import dotenv from 'dotenv';

dotenv.config();

export const env = {
  DB_NAME: process.env.DB_NAME || 'gold_pwa',
  DB_USER: process.env.DB_USER || 'root',
  DB_PASS: process.env.DB_PASS || '123456',
  DB_HOST: process.env.DB_HOST || '127.0.0.1',
  DB_PORT: process.env.DB_PORT || '3306',
  JWT_SECRET: process.env.JWT_SECRET || 'segredo_super_secreto',
  PORT: process.env.PORT || '3001',
};