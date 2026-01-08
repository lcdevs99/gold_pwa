import { User } from '../models/user';

export const createUser = async (data: any) => {
  // ✅ Agora não rehasha, apenas salva o valor recebido
  return User.create(data);
};

export const findUserByEmail = async (email: string) => {
  return User.findOne({ where: { email } });
};

export const findUserById = async (id: number) => {
  return User.findByPk(id);
};

export const findAllUsers = async () => {
  return User.findAll();
};