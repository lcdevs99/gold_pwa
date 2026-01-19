import { Log } from '../models/log';
import { User } from '../models/user';

export const createLog = async (
  userId: number,
  role: 'admin' | 'client',
  action: string
) => {
  return Log.create({
    userId,
    role,
    action,
  });
};

export const findLogsByUser = async (userId: number) => {
  return Log.findAll({
    where: { userId },
    include: [{ model: User, as: 'User', attributes: ['nome', 'sobrenome', 'role'] }],
    order: [['timestamp', 'DESC']],
  });
};

export const findAllLogs = async () => {
  return Log.findAll({
    include: [{ model: User, as: 'User', attributes: ['nome', 'sobrenome', 'role'] }],
    order: [['timestamp', 'DESC']],
  });
};