import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { env } from '../config/env';
import { createUser, findUserByEmail } from '../services/userService';
import { handleError } from '../utils/errorHandler';
import { createLog } from '../services/logService';

export const register = async (req: Request, res: Response) => {
  try {
    console.log('📥 Dados recebidos no body:', req.body);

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

    // Validação de campos obrigatórios
    const camposObrigatorios = [
      nome, sobrenome, email, senha, cep, endereco,
      numero, bairro, cidade, estado
    ];

    if (camposObrigatorios.some((campo) => !campo)) {
      console.warn('⚠️ Campos obrigatórios faltando:', camposObrigatorios);
      return handleError(res, 400, 'Todos os campos obrigatórios devem ser preenchidos');
    }

    // Validação de senha forte
    const passwordRegex = /^(?=.*[A-Z])(?=.*[!@#$%^&*()_+{}\[\]:;<>,.?~\\/-]).{8,}$/;
    if (!passwordRegex.test(senha)) {
      console.warn('⚠️ Senha inválida recebida:', senha);
      return handleError(
        res,
        400,
        'A senha deve ter no mínimo 8 caracteres, incluir uma letra maiúscula e um caractere especial.'
      );
    }

    // Verificar se o email já está cadastrado
    console.log('🔍 Verificando se email já existe:', email);
    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      console.warn('⚠️ Email já cadastrado:', email);
      return handleError(res, 409, 'Email já cadastrado');
    }

    // Criptografar senha
    console.log('🔑 Criptografando senha...');
    const hashedPassword = await bcrypt.hash(senha, 10);

    // Criar usuário
    console.log('🛠️ Criando usuário no banco...');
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

    console.log('✅ Usuário criado com ID:', user.id);

    // Registrar log
    console.log('📝 Registrando log de criação...');
    await createLog(user.id, user.role, 'Usuário registrado');

    console.log('🚀 Registro concluído com sucesso!');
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
    console.error('❌ Erro no register:', error);
    return handleError(res, 500, 'Erro ao registrar usuário', error);
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    console.log('📥 Dados recebidos no body (login):', req.body);

    const { email, senha } = req.body;

    if (!email || !senha) {
      console.warn('⚠️ Email ou senha não fornecidos');
      return handleError(res, 400, 'Email e senha são obrigatórios');
    }

    console.log('🔍 Buscando usuário pelo email:', email);
    const user = await findUserByEmail(email);

    if (!user) {
      console.warn('⚠️ Usuário não encontrado para email:', email);
      return handleError(res, 404, 'Usuário não encontrado');
    }

    console.log('✅ Usuário encontrado:', {
      id: user.id,
      email: user.email,
      role: user.role,
      senha: user.senha // importante para ver se veio o hash
    });

    console.log('🔑 Comparando senha informada com hash armazenado...');
    console.log('👉 Senha informada:', senha);
    console.log('👉 Hash armazenado:', user.senha);

    const isPasswordValid = await bcrypt.compare(senha, user.senha);

    console.log('🔎 Resultado da comparação:', isPasswordValid);

    if (!isPasswordValid) {
      console.warn('⚠️ Senha inválida para usuário:', email);
      return handleError(res, 401, 'Senha inválida');
    }

    console.log('🔐 Gerando token JWT...');
    const token = jwt.sign({ id: user.id, role: user.role }, env.JWT_SECRET, {
      expiresIn: '1d'
    });

    await createLog(user.id, user.role, 'Usuário fez login');
    console.log('📝 Log de login registrado');

    console.log('🚀 Login concluído com sucesso!');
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
    console.error('❌ Erro no login:', error);
    return handleError(res, 500, 'Erro ao realizar login', error);
  }
};