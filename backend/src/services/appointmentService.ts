import { User } from '../models/user';
import { Appointment } from '../models/appointment';

type AppointmentStatus = 'pending' | 'confirmed' | 'cancelled';

interface AppointmentWithUser {
  id: number;
  userId: number;
  createdBy: number;
  salaId: number;
  data: Date;
  horario: string;
  nomeSala?: string;
  horarioSala?: string;
  duracao?: number;
  descricao?: string;
  status: AppointmentStatus;
  createdAt?: Date;
  updatedAt?: Date;
  User?: { nome: string; sobrenome: string };
}

export const createAppointment = async (data: {
  userId: number;
  createdBy: number;
  salaId: number;
  data: Date | string;
  horario: string;
}) => {
  const normalizedData =
    typeof data.data === 'string' ? new Date(data.data) : data.data;

  const appointment = await Appointment.create({
    ...data,
    data: normalizedData,
    status: 'pending',
  });

  const appointmentWithUser = await Appointment.findByPk(appointment.id, {
    include: [{ model: User, attributes: ['nome', 'sobrenome'] }],
  });

  const plain = appointmentWithUser?.toJSON() as AppointmentWithUser;
  const { User: user, ...rest } = plain;
  return {
    ...rest,
    nomeCompleto: user ? `${user.nome} ${user.sobrenome}` : undefined,
  };
};

export const findAppointmentsByUser = async (userId: number) => {
  const appointments = await Appointment.findAll({
    where: { userId },
    include: [{ model: User, attributes: ['nome', 'sobrenome'] }],
  });

  return appointments.map((a) => {
    const plain = a.toJSON() as AppointmentWithUser;
    const { User: user, ...rest } = plain;
    return {
      ...rest,
      nomeCompleto: user ? `${user.nome} ${user.sobrenome}` : undefined,
    };
  });
};

export const findAllAppointments = async () => {
  const appointments = await Appointment.findAll({
    include: [{ model: User, attributes: ['nome', 'sobrenome'] }],
  });

  return appointments.map((a) => {
    const plain = a.toJSON() as AppointmentWithUser;
    const { User: user, ...rest } = plain;
    return {
      ...rest,
      nomeCompleto: user ? `${user.nome} ${user.sobrenome}` : undefined,
    };
  });
};

export const updateAppointmentStatusForClient = async (
  appointmentId: number,
  status: AppointmentStatus,
  userId: number
) => {
  const appointment = await Appointment.findByPk(appointmentId);
  if (!appointment) return null;

  if (appointment.userId !== userId) {
    return null;
  }

  appointment.status = status;
  await appointment.save();

  const appointmentWithUser = await Appointment.findByPk(appointment.id, {
    include: [{ model: User, attributes: ['nome', 'sobrenome'] }],
  });

  const plain = appointmentWithUser?.toJSON() as AppointmentWithUser;
  const { User: user, ...rest } = plain;
  return {
    ...rest,
    nomeCompleto: user ? `${user.nome} ${user.sobrenome}` : undefined,
  };
};

export const updateAppointmentStatusForAdmin = async (
  appointmentId: number,
  status: AppointmentStatus
) => {
  const appointment = await Appointment.findByPk(appointmentId);
  if (!appointment) return null;

  appointment.status = status;
  await appointment.save();

  const appointmentWithUser = await Appointment.findByPk(appointment.id, {
    include: [{ model: User, attributes: ['nome', 'sobrenome'] }],
  });

  const plain = appointmentWithUser?.toJSON() as AppointmentWithUser;
  const { User: user, ...rest } = plain;
  return {
    ...rest,
    nomeCompleto: user ? `${user.nome} ${user.sobrenome}` : undefined,
  };
};

export const editAppointment = async (
  id: number,
  updates: Partial<
    Pick<Appointment, 'nomeSala' | 'horarioSala' | 'duracao' | 'descricao' | 'salaId'>
  >
) => {
  const appointment = await Appointment.findByPk(id);
  if (!appointment) return null;

  if (updates.salaId != null) appointment.salaId = Number(updates.salaId);
  if (updates.nomeSala) appointment.nomeSala = updates.nomeSala;
  if (updates.horarioSala) appointment.horarioSala = updates.horarioSala;

  if (updates.duracao != null) {
    if (typeof updates.duracao === 'number') {
      appointment.duracao = updates.duracao;
    } else {
      const match = String(updates.duracao).match(/\d+/);
      appointment.duracao = match ? Number(match[0]) : appointment.duracao;
    }
  }

  if (updates.descricao) appointment.descricao = updates.descricao;

  await appointment.save();

  const appointmentWithUser = await Appointment.findByPk(appointment.id, {
    include: [{ model: User, attributes: ['nome', 'sobrenome'] }],
  });

  const plain = appointmentWithUser?.toJSON() as AppointmentWithUser;
  const { User: user, ...rest } = plain;
  return {
    ...rest,
    nomeCompleto: user ? `${user.nome} ${user.sobrenome}` : undefined,
  };
};