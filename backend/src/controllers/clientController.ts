import { Request, Response } from 'express';
import { handleError } from '../utils/errorHandler';
import { findUserById } from '../services/userService';
import { findAppointmentsByUser, createAppointment } from '../services/appointmentService';
import { findLogsByUser, createLog } from '../services/logService';

// Perfil do cliente
export const getProfile = async (req: Request, res: Response) => {
  try {
    const user = await findUserById(req.user!.id);
    if (!user) return handleError(res, 404, 'Usuário não encontrado');

    await createLog(req.user!.id, req.user!.role, 'Cliente visualizou perfil');

    return res.json({ success: true, user });
  } catch (error) {
    return handleError(res, 500, 'Erro interno ao buscar perfil', error);
  }
};

// Cliente busca seus próprios agendamentos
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

// 🚀 Cliente cria agendamento (apenas salaId, data e horário)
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

// Cliente busca seus próprios logs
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