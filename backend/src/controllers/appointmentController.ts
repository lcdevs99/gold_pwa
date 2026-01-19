import { Request, Response } from 'express';
import { handleError } from '../utils/errorHandler';
import {
  createAppointment,
  findAppointmentsByUser,
  findAllAppointments,
  updateAppointmentStatusForClient,
  updateAppointmentStatusForAdmin,
  editAppointment,
} from '../services/appointmentService';
import { createLog } from '../services/logService';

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

    return res
      .status(201)
      .json({ success: true, message: 'Agendamento criado com sucesso', appointment });
  } catch (error) {
    return handleError(res, 500, 'Erro interno ao criar agendamento', error);
  }
};

export const getMyAppointments = async (req: Request, res: Response) => {
  try {
    const appointments = await findAppointmentsByUser(req.user!.id);

    await createLog(req.user!.id, req.user!.role, 'Cliente visualizou seus agendamentos');

    return res.json({ success: true, appointments });
  } catch (error) {
    return handleError(res, 500, 'Erro interno ao buscar agendamentos', error);
  }
};

export const updateMyAppointmentStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !['pending', 'confirmed', 'cancelled'].includes(status)) {
      return handleError(
        res,
        422,
        'Status inválido. Use "pending", "confirmed" ou "cancelled".'
      );
    }

    const appointment = await updateAppointmentStatusForClient(Number(id), status, req.user!.id);
    if (!appointment) {
      return handleError(res, 404, 'Agendamento não encontrado ou não pertence a este usuário');
    }

    await createLog(
      req.user!.id,
      req.user!.role,
      `Cliente ajustou status do próprio agendamento ${id} para ${status}`
    );

    return res.json({ success: true, message: 'Status atualizado com sucesso', appointment });
  } catch (error) {
    return handleError(res, 500, 'Erro interno ao atualizar status do agendamento', error);
  }
};

export const getAllAppointments = async (req: Request, res: Response) => {
  try {
    const appointments = await findAllAppointments();

    await createLog(req.user!.id, req.user!.role, 'Admin listou todos os agendamentos');

    return res.json({ success: true, appointments });
  } catch (error) {
    return handleError(res, 500, 'Erro interno ao buscar agendamentos', error);
  }
};

export const adjustAppointmentStatus = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !['pending', 'confirmed', 'cancelled'].includes(status)) {
      return handleError(
        res,
        422,
        'Status inválido. Use "pending", "confirmed" ou "cancelled".'
      );
    }

    const appointment = await updateAppointmentStatusForAdmin(Number(id), status);
    if (!appointment) return handleError(res, 404, 'Agendamento não encontrado');

    await createLog(
      req.user!.id,
      req.user!.role,
      `Admin ajustou status do agendamento ${id} para ${status}`
    );

    return res.json({ success: true, message: 'Status atualizado com sucesso', appointment });
  } catch (error) {
    return handleError(res, 500, 'Erro interno ao ajustar status do agendamento', error);
  }
};

export const editAppointmentDetails = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { salaId, nomeSala, horarioSala, duracao, descricao } = req.body;

    const appointment = await editAppointment(Number(id), {
      salaId,
      nomeSala,
      horarioSala,
      duracao,
      descricao,
    });
    if (!appointment) return handleError(res, 404, 'Agendamento não encontrado');

    await createLog(req.user!.id, req.user!.role, `Admin editou detalhes do agendamento ${id}`);

    return res.json({ success: true, message: 'Agendamento atualizado com sucesso', appointment });
  } catch (error) {
    return handleError(res, 500, 'Erro interno ao editar agendamento', error);
  }
};