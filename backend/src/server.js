require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const transacaoRoutes = require('./routes/transacaoRoutes');

const app = express();
const PORT = Number(process.env.PORT || 3000);
const MONGODB_URI = process.env.MONGODB_URI;

app.use(cors({ origin: process.env.FRONTEND_ORIGIN || 'http://localhost:4200' }));
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ status: 'API do Gestor Financeiro Pessoal operacional!' });
});

app.use('/api/transacoes', transacaoRoutes);
app.use((req, res) => res.status(404).json({ mensagem: 'Rota não encontrada.' }));

app.use((erro, req, res, next) => {
  if (res.headersSent) return next(erro);
  if (erro.type === 'entity.parse.failed') {
    return res.status(400).json({ mensagem: 'O corpo da requisição precisa ser um JSON válido.' });
  }
  if (erro.type === 'entity.too.large') {
    return res.status(413).json({ mensagem: 'O corpo da requisição é muito grande.' });
  }
  if (erro instanceof mongoose.Error.ValidationError) {
    return res.status(400).json({ mensagem: 'Confira os dados da movimentação.' });
  }
  console.error('Falha na API:', erro.name);
  return res.status(500).json({ mensagem: 'Erro interno ao processar a movimentação.' });
});

async function iniciar() {
  if (!MONGODB_URI) throw new Error('Configure MONGODB_URI no arquivo .env.');
  if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
    throw new Error('Configure PORT com um número entre 1 e 65535.');
  }
  try {
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
  } catch {
    throw new Error('Falha na conexão com o MongoDB. Verifique o endereço e se o banco está acessível.');
  }
  const servidor = app.listen(PORT, () => {
    console.log(`MongoDB conectado. API disponível em http://localhost:${PORT}`);
  });
  servidor.on('error', (erro) => {
    console.error(`Não foi possível iniciar a API na porta ${PORT}: ${erro.code}`);
    process.exit(1);
  });
}

if (require.main === module) {
  iniciar().catch((erro) => {
    console.error(erro.message);
    process.exit(1);
  });
}

module.exports = app;
