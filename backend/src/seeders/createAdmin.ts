import bcrypt from 'bcryptjs';
import { User } from '../models/user';
import { sequelize } from '../config/database';

async function createAdmin() {
  try {
    await sequelize.authenticate();
    await sequelize.sync();

    const existingAdmin = await User.findOne({ where: { email: 'admin@system.com' } });
    if (existingAdmin) {
      return;
    }

    const hashedPassword = await bcrypt.hash('Admin@123', 10);

    await User.create({
      nome: 'Super',
      sobrenome: 'Admin',
      email: 'admin@system.com',
      senha: hashedPassword,
      cep: '00000-000',
      endereco: 'Rua Principal',
      numero: '100',
      bairro: 'Centro',
      cidade: 'Niterói',
      estado: 'RJ',
      role: 'admin',
      status: 'active',
    });

  } catch (err) {
    console.error(' Erro ao criar admin:', err);
  } finally {
    await sequelize.close();
  }
}

createAdmin();