import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import { sequelize } from './config/database';
import { User } from './models/user';

// Rotas
import authRoutes from './routes/auth.routes';
import clientRoutes from './routes/client.routes';
import adminRoutes from './routes/admin.routes';

const app = express();

console.log('🟢 Inicializando servidor Express...');

app.use(cors());
console.log('✅ Middleware CORS habilitado');

app.use(express.json());
console.log('✅ Middleware JSON habilitado');

// Middleware global para logar todas as requisições
app.use((req, res, next) => {
  console.log(`📩 Requisição recebida: ${req.method} ${req.url}`);
  next();
});

// Rotas principais
app.use('/auth', authRoutes);
app.use('/client', clientRoutes);
app.use('/admin', adminRoutes);

// Função para garantir que o admin exista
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
    console.log('✅ Admin criado automaticamente');
  } else {
    console.log('⚠️ Admin já existe, não foi recriado');
  }
}

// Teste de conexão com banco e sincronização
sequelize.authenticate()
  .then(async () => {
    console.log('✅ Conexão com banco estabelecida com sucesso');
    await sequelize.sync({ alter: true }); // garante que as tabelas existam
    console.log('📦 Tabelas sincronizadas com sucesso');

    // Cria admin automaticamente se não existir
    await seedAdmin();
  })
  .catch(err => console.error('❌ Erro ao conectar no banco:', err));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
});