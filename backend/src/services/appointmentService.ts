import { Appointment } from '../models/appointment';

type AppointmentStatus = 'pending' | 'confirmed' | 'cancelled';

// Cliente cria agendamento (só 3 campos)
export const createAppointment = async (data: {
  userId: number;
  createdBy: number;
  salaId: number;
  data: Date;
  horario: string;
}) => {
  return Appointment.create({
    ...data,
    status: 'pending',
  });
};

// Buscar agendamentos de um usuário (cliente)
export const findAppointmentsByUser = async (userId: number) => {
  return Appointment.findAll({ where: { userId } });
};

// Buscar todos os agendamentos (admin)
export const findAllAppointments = async () => {
  return Appointment.findAll();
};

// Atualizar status de um agendamento (admin)
export const updateAppointmentStatus = async (id: number, status: AppointmentStatus) => {
  const appointment = await Appointment.findByPk(id);
  if (!appointment) return null;

  appointment.status = status;
  await appointment.save();
  return appointment;
};

// Admin edita detalhes do agendamento
export const editAppointment = async (
  id: number,
  updates: Partial<Pick<Appointment, 'nomeSala' | 'horarioSala' | 'duracao' | 'descricao'>>
) => {
  const appointment = await Appointment.findByPk(id);
  if (!appointment) return null;

  if (updates.nomeSala) appointment.nomeSala = updates.nomeSala;
  if (updates.horarioSala) appointment.horarioSala = updates.horarioSala;
  if (updates.duracao) appointment.duracao = updates.duracao;
  if (updates.descricao) appointment.descricao = updates.descricao;

  await appointment.save();
  return appointment;
};