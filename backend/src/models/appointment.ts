import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';
import { User } from './user';

interface AppointmentAttributes {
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
  status: 'pending' | 'confirmed' | 'cancelled';
}

interface AppointmentCreationAttributes
  extends Optional<
    AppointmentAttributes,
    'id' | 'status' | 'nomeSala' | 'horarioSala' | 'duracao' | 'descricao'
  > {}

export class Appointment extends Model<AppointmentAttributes, AppointmentCreationAttributes>
  implements AppointmentAttributes {
  public id!: number;
  public userId!: number;
  public createdBy!: number;
  public salaId!: number;
  public data!: Date;
  public horario!: string;
  public nomeSala?: string;
  public horarioSala?: string;
  public duracao?: number;
  public descricao?: string;
  public status!: 'pending' | 'confirmed' | 'cancelled';
}

Appointment.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
    },
    createdBy: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
    },
    salaId: {
      type: DataTypes.INTEGER.UNSIGNED,
      allowNull: false,
    },
    data: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    horario: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    nomeSala: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    horarioSala: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    duracao: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    descricao: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    status: {
      type: DataTypes.ENUM('pending', 'confirmed', 'cancelled'),
      defaultValue: 'pending',
    },
  },
  {
    sequelize,
    tableName: 'appointments',
  }
);

Appointment.belongsTo(User, { foreignKey: 'userId' });
