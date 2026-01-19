import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import { sequelize } from './config/database';
import { User } from './models/user';

import authRoutes from './routes/auth.routes';
import clientRoutes from './routes/client.routes';
import adminRoutes from './routes/admin.routes';

const app = express();


app.use(cors());

app.use(express.json());

app.use((req, res, next) => {
  next();
});

app.use('/auth', authRoutes);
app.use('/client', clientRoutes);
app.use('/admin', adminRoutes);

async function seedAdmin() {
  const existingAdmin = await User.findOne({ where: { email: 'admin@system.com' } });
  if (!existingAdmin) {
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
  } else {
    console.log(' Admin já existe, não foi recriado');
  }
}

sequelize.authenticate()
  .then(async () => {
    await sequelize.sync({ alter: true }); 

    await seedAdmin();
  })
  .catch(err => console.error(' Erro ao conectar no banco:', err));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(` Servidor rodando na porta ${PORT}`);
});