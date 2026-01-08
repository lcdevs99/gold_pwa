import { Request, Response } from 'express';
import { handleError } from '../utils/errorHandler';
import { findAllLogs, createLog } from '../services/logService';
import { findUserById, findAllUsers } from '../services/userService';

export const getAllUsers = async (_req: Request, res: Response) => {
  try {
    const users = await findAllUsers();
    if (!users || users.length === 0) {
      return handleError(res, 404, 'Nenhum usuário encontrado');
    }

    // Remover campo senha da resposta
    const safeUsers = users.map(user => {
      const { senha, ...rest } = user.toJSON(); // Sequelize retorna instância, então usamos toJSON()
      return rest;
    });

    // Log da ação do admin
    await createLog(_req.user!.id, _req.user!.role, 'Admin listou todos os usuários');

    return res.json({ success: true, users: safeUsers });
  } catch (error) {
    return handleError(res, 500, 'Erro interno ao buscar usuários', error);
  }
};

export const updateUserStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !['active', 'inactive'].includes(status)) {
      return handleError(res, 422, 'Status inválido. Use "active" ou "inactive".');
    }

    const user = await findUserById(Number(id));
    if (!user) return handleError(res, 404, 'Usuário não encontrado');

    user.status = status;
    await user.save();

    // Registrar log da ação do admin
    await createLog(req.user!.id, req.user!.role, `Admin alterou status do usuário ${user.id} para ${status}`);

    // Remover senha da resposta
    const { senha, ...safeUser } = user.toJSON();

    return res.json({ success: true, message: 'Status atualizado com sucesso', user: safeUser });
  } catch (error) {
    return handleError(res, 500, 'Erro interno ao atualizar status', error);
  }
};

export const getLogs = async (req: Request, res: Response) => {
  try {
    const logs = await findAllLogs();
    if (!logs || logs.length === 0) {
      return handleError(res, 404, 'Nenhum log encontrado');
    }

    // Log da ação do admin
    await createLog(req.user!.id, req.user!.role, 'Admin visualizou todos os logs');

    return res.json({ success: true, logs });
  } catch (error) {
    return handleError(res, 500, 'Erro interno ao buscar logs', error);
  }
};