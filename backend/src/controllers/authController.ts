import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { env } from '../config/env';
import { createUser, findUserByEmail } from '../services/userService';
import { handleError } from '../utils/errorHandler';
import { createLog } from '../services/logService';

export const register = async (req: Request, res: Response) => {
  try {

    const {
      nome,
      sobrenome,
      email,
      senha,
      cep,
      endereco,
      numero,
      bairro,
      cidade,
      estado
    } = req.body;

    const camposObrigatorios = [
      nome, sobrenome, email, senha, cep, endereco,
      numero, bairro, cidade, estado
    ];

    if (camposObrigatorios.some((campo) => !campo)) {
      return handleError(res, 400, 'Todos os campos obrigatórios devem ser preenchidos');
    }

    const passwordRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+{}\[\]:;<>,.?~\\/-]).{8,}$/;
    if (!passwordRegex.test(senha)) {
      return handleError(
        res,
        400,
        'A senha deve ter no mínimo 8 caracteres, incluir uma letra maiúscula e um caractere especial.'
      );
    }

    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return handleError(res, 409, 'Email já cadastrado');
    }

    const hashedPassword = await bcrypt.hash(senha, 10);

    const user = await createUser({
      nome,
      sobrenome,
      email,
      senha: hashedPassword,
      cep,
      endereco,
      numero,
      bairro,
      cidade,
      estado,
      role: 'client'
    });

    await createLog(user.id, user.role, 'Usuário registrado');

    return res.status(201).json({
      success: true,
      message: 'Usuário criado com sucesso',
      user: {
        id: user.id,
        nome: user.nome,
        sobrenome: user.sobrenome,
        email: user.email,
        role: user.role,
        status: user.status,
        dataCadastro: user.dataCadastro,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      }
    });
  } catch (error) {
    return handleError(res, 500, 'Erro ao registrar usuário', error);
  }
};

export const login = async (req: Request, res: Response) => {
  try {

    const { email, senha } = req.body;

    if (!email || !senha) {
      return handleError(res, 400, 'Email e senha são obrigatórios');
    }

    const user = await findUserByEmail(email);

    if (!user) {
      return handleError(res, 404, 'Usuário não encontrado');
    }


    const isPasswordValid = await bcrypt.compare(senha, user.senha);


    if (!isPasswordValid) {
      return handleError(res, 401, 'Senha inválida');
    }

    const token = jwt.sign({ id: user.id, role: user.role }, env.JWT_SECRET, {
      expiresIn: '7d'
    });

    await createLog(user.id, user.role, 'Usuário fez login');

    return res.json({
      success: true,
      message: 'Login realizado com sucesso',
      user: {
        id: user.id,
        nome: user.nome,
        sobrenome: user.sobrenome,
        email: user.email,
        role: user.role,
        status: user.status,
        dataCadastro: user.dataCadastro,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      },
      token
    });
  } catch (error) {
    return handleError(res, 500, 'Erro ao realizar login', error);
  }
};