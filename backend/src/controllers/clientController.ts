import { Request, Response } from 'express';
import { handleError } from '../utils/errorHandler';
import { findUserById } from '../services/userService';
import { findAppointmentsByUser, createAppointment } from '../services/appointmentService';
import { findLogsByUser, createLog } from '../services/logService';

export const getProfile = async (req: Request, res: Response) => {
  try {
    const user = await findUserById(req.user!.id);
    if (!user) {
      return handleError(res, 404, 'Usuário não encontrado');
    }

    await createLog(req.user!.id, req.user!.role, 'Cliente visualizou perfil');

    return res.json({ success: true, user });
  } catch (error) {
    return handleError(res, 500, 'Erro interno ao buscar perfil', error);
  }
};

export const updateProfile = async (req: Request, res: Response) => {
  try {
    const user = await findUserById(req.user!.id);
    if (!user) return handleError(res, 404, 'Usuário não encontrado');

    await user.update(req.body);
    await createLog(req.user!.id, req.user!.role, 'Cliente atualizou perfil');

    return res.json({ success: true, message: 'Perfil atualizado com sucesso', user });
  } catch (error) {
    return handleError(res, 500, 'Erro interno ao atualizar perfil', error);
  }
};

export const getMyAppointments = async (req: Request, res: Response) => {
  try {
    const appointments = await findAppointmentsByUser(req.user!.id);
    if (!appointments || appointments.length === 0) {
      return handleError(res, 404, 'Nenhum agendamento encontrado');
    }

    await createLog(req.user!.id, req.user!.role, 'Cliente buscou seus agendamentos');

    return res.json({ success: true, appointments });
  } catch (error) {
    return handleError(res, 500, 'Erro interno ao buscar agendamentos', error);
  }
};

export const createMyAppointment = async (req: Request, res: Response) => {
  try {
    const { salaId, data, horario } = req.body;

    if (!salaId || !data || !horario) {
      return handleError(res, 400, 'Campos obrigatórios: salaId, data e horário');
    }

    const appointment = await createAppointment({
      userId: req.user!.id,
      createdBy: req.user!.id,
      salaId,
      data,
      horario,
    });

    await createLog(req.user!.id, req.user!.role, 'Cliente criou um agendamento');

    return res.status(201).json({ success: true, message: 'Agendamento criado com sucesso', appointment });
  } catch (error) {
    return handleError(res, 500, 'Erro interno ao criar agendamento', error);
  }
};

export const getMyLogs = async (req: Request, res: Response) => {
  try {
    const logs = await findLogsByUser(req.user!.id);
    if (!logs || logs.length === 0) {
      return handleError(res, 404, 'Nenhum log encontrado');
    }

    await createLog(req.user!.id, req.user!.role, 'Cliente visualizou seus logs');

    return res.json({ success: true, logs });
  } catch (error) {
    return handleError(res, 500, 'Erro interno ao buscar logs', error);
  }
};