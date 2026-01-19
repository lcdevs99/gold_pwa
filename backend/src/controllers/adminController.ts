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

    const safeUsers = users.map(user => {
      const { senha, ...rest } = user.toJSON();
      return rest;
    });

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

    await createLog(req.user!.id, req.user!.role, `Admin alterou status do usuário ${user.id} para ${status}`);

    const { senha, ...safeUser } = user.toJSON();
    return res.json({ success: true, message: 'Status atualizado com sucesso', user: safeUser });
  } catch (error) {
    return handleError(res, 500, 'Erro interno ao atualizar status', error);
  }
};

export const updateUserPermissions = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { permissoes } = req.body;

    if (req.user!.role !== 'admin') {
      return handleError(res, 403, 'Somente administradores podem alterar permissões');
    }

    if (!Array.isArray(permissoes)) {
      return handleError(res, 422, 'Permissões inválidas. Envie um array de permissões.');
    }

    const validPermissoes = ['agendamento', 'logs'];
    const invalid = permissoes.filter(p => !validPermissoes.includes(p));
    if (invalid.length > 0) {
      return handleError(res, 422, `Permissões inválidas: ${invalid.join(', ')}`);
    }

    const user = await findUserById(Number(id));
    if (!user) return handleError(res, 404, 'Usuário não encontrado');

    user.permissoes = permissoes;
    await user.save();

    await createLog(req.user!.id, req.user!.role, `Admin alterou permissões do usuário ${user.id} para [${permissoes.join(', ')}]`);

    const { senha, ...safeUser } = user.toJSON();
    return res.json({ success: true, message: 'Permissões atualizadas com sucesso', user: safeUser });
  } catch (error) {
    return handleError(res, 500, 'Erro interno ao atualizar permissões', error);
  }
};

export const getLogs = async (req: Request, res: Response) => {
  try {
    const logs = await findAllLogs();
    if (!logs || logs.length === 0) {
      return handleError(res, 404, 'Nenhum log encontrado');
    }

    await createLog(req.user!.id, req.user!.role, 'Admin visualizou todos os logs');

    return res.json({ success: true, logs });
  } catch (error) {
    return handleError(res, 500, 'Erro interno ao buscar logs', error);
  }
};