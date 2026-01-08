import { DataTypes, Model, Optional } from 'sequelize';
import { sequelize } from '../config/database';

interface UserAttributes {
  id: number;
  nome: string;
  sobrenome: string;
  email: string;
  senha: string;
  cep: string;
  endereco: string;
  numero: string;
  complemento?: string;
  bairro: string;
  cidade: string;
  estado: string;
  role: 'admin' | 'client';
  status: 'active' | 'inactive';
  dataCadastro: Date;
  createdAt?: Date;   // ✅ adicionar
  updatedAt?: Date;   // ✅ adicionar
}

interface UserCreationAttributes
  extends Optional<UserAttributes, 'id' | 'status' | 'dataCadastro' | 'complemento' | 'createdAt' | 'updatedAt'> {}

export class User extends Model<UserAttributes, UserCreationAttributes>
  implements UserAttributes {
  public id!: number;
  public nome!: string;
  public sobrenome!: string;
  public email!: string;
  public senha!: string;
  public cep!: string;
  public endereco!: string;
  public numero!: string;
  public complemento?: string;
  public bairro!: string;
  public cidade!: string;
  public estado!: string;
  public role!: 'admin' | 'client';
  public status!: 'active' | 'inactive';
  public dataCadastro!: Date;

  // ✅ agora o TS reconhece
  public readonly createdAt!: Date;
  public readonly updatedAt!: Date;
}

User.init(
  {
    id: {
      type: DataTypes.INTEGER.UNSIGNED,
      autoIncrement: true,
      primaryKey: true,
    },
    nome: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    sobrenome: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    senha: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    cep: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    endereco: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    numero: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    complemento: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    bairro: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    cidade: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    estado: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    role: {
      type: DataTypes.ENUM('admin', 'client'),
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('active', 'inactive'),
      defaultValue: 'active',
    },
    dataCadastro: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    sequelize,
    tableName: 'users',
    timestamps: true, // ✅ garante createdAt e updatedAt
  }
);