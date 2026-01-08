import { Request, Response } from 'express';
import { handleError } from '../utils/errorHandler';
import {
  createAppointment,
  findAppointmentsByUser,
  findAllAppointments,
  updateAppointmentStatus,
  editAppointment,
} from '../services/appointmentService';
import { createLog } from '../services/logService';

// Cliente cria agendamento para si mesmo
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

// Cliente busca seus próprios agendamentos
export const getMyAppointments = async (req: Request, res: Response) => {
  try {
    const appointments = await findAppointmentsByUser(req.user!.id);
    if (!appointments || appointments.length === 0) {
      return handleError(res, 404, 'Nenhum agendamento encontrado');
    }

    await createLog(req.user!.id, req.user!.role, 'Cliente visualizou seus agendamentos');

    return res.json({ success: true, appointments });
  } catch (error) {
    return handleError(res, 500, 'Erro interno ao buscar agendamentos', error);
  }
};

// Admin lista todos os agendamentos
export const getAllAppointments = async (req: Request, res: Response) => {
  try {
    const appointments = await findAllAppointments();
    if (!appointments || appointments.length === 0) {
      return handleError(res, 404, 'Nenhum agendamento encontrado');
    }

    await createLog(req.user!.id, req.user!.role, 'Admin listou todos os agendamentos');

    return res.json({ success: true, appointments });
  } catch (error) {
    return handleError(res, 500, 'Erro interno ao buscar agendamentos', error);
  }
};

// Admin ajusta status de um agendamento
export const adjustAppointmentStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !['pending', 'confirmed', 'cancelled'].includes(status)) {
      return handleError(res, 422, 'Status inválido. Use "pending", "confirmed" ou "cancelled".');
    }

    const appointment = await updateAppointmentStatus(Number(id), status);
    if (!appointment) return handleError(res, 404, 'Agendamento não encontrado');

    await createLog(req.user!.id, req.user!.role, `Admin ajustou status do agendamento ${id} para ${status}`);

    return res.json({ success: true, message: 'Status atualizado com sucesso', appointment });
  } catch (error) {
    return handleError(res, 500, 'Erro interno ao ajustar status do agendamento', error);
  }
};

// Admin edita detalhes de um agendamento
export const editAppointmentDetails = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { nomeSala, horarioSala, duracao, descricao } = req.body;

    const appointment = await editAppointment(Number(id), { nomeSala, horarioSala, duracao, descricao });
    if (!appointment) return handleError(res, 404, 'Agendamento não encontrado');

    await createLog(req.user!.id, req.user!.role, `Admin editou detalhes do agendamento ${id}`);

    return res.json({ success: true, message: 'Agendamento atualizado com sucesso', appointment });
  } catch (error) {
    return handleError(res, 500, 'Erro interno ao editar agendamento', error);
  }
};