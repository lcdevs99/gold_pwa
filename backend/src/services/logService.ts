import { Log } from '../models/log';

export const createLog = async (userId: number, role: 'admin' | 'client', action: string) => {
  return Log.create({
    userId,
    role,
    action,
  });
};

export const findLogsByUser = async (userId: number) => {
  return Log.findAll({ where: { userId } });
};

export const findAllLogs = async () => {
  return Log.findAll();
};