import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface LogAttributes {
  id: number;
  userId: number;
  role: 'admin' | 'client';
  action: string;
  timestamp: Date;
}

interface LogCreationAttributes extends Optional<LogAttributes, 'id' | 'timestamp'> {}

export class Log extends Model<LogAttributes, LogCreationAttributes> implements LogAttributes {
  public id!: number;
  public userId!: number;
  public role!: 'admin' | 'client';
  public action!: string;
  public timestamp!: Date;
}

Log.init(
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
    role: {
      type: DataTypes.ENUM('admin', 'client'),
      allowNull: false,
    },
    action: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    timestamp: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    tableName: 'logs',
  }
);