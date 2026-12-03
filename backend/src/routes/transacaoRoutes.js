const express = require('express');
const mongoose = require('mongoose');
const Transacao = require('../models/Transacao');

const router = express.Router();

function rotaAsync(acao) {
  return (req, res, next) => Promise.resolve(acao(req, res)).catch(next);
}

function obterDados(req, res, next) {
  const { descricao, valor, tipo, categoria, data } = req.body ?? {};
  if (typeof descricao !== 'string' || !descricao.trim() ||
      typeof categoria !== 'string' || !categoria.trim() ||
      !['receita', 'despesa'].includes(tipo) ||
      typeof valor !== 'number' || !Number.isFinite(valor) || valor < 0.01 ||
      Number(valor.toFixed(2)) !== valor) {
    return res.status(400).json({
      mensagem: 'Informe descrição, categoria, tipo válido e valor positivo com até duas casas decimais.'
    });
  }

  const dataUtc = typeof data === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data)
    ? new Date(data + 'T00:00:00.000Z')
    : new Date(NaN);
  if (!Number.isFinite(dataUtc.getTime()) || dataUtc.toISOString().slice(0, 10) !== data) {
    return res.status(400).json({ mensagem: 'Informe uma data válida no formato AAAA-MM-DD.' });
  }

  res.locals.dados = { descricao, valor, tipo, categoria, data: dataUtc };
  next();
}

router.param('id', (req, res, next, id) => {
  if (!mongoose.isObjectIdOrHexString(id)) {
    return res.status(400).json({ mensagem: 'ID da movimentação inválido.' });
  }
  next();
});

router.get('/', rotaAsync(async (req, res) => {
  res.json(await Transacao.find().sort({ data: -1, createdAt: -1, _id: -1 }));
}));

router.get('/:id', rotaAsync(async (req, res) => {
  const transacao = await Transacao.findById(req.params.id);
  if (!transacao) return res.status(404).json({ mensagem: 'Movimentação não encontrada.' });
  res.json(transacao);
}));

router.post('/', obterDados, rotaAsync(async (req, res) => {
  res.status(201).json(await Transacao.create(res.locals.dados));
}));

router.put('/:id', obterDados, rotaAsync(async (req, res) => {
  const transacao = await Transacao.findByIdAndUpdate(req.params.id, res.locals.dados, {
    new: true,
    runValidators: true
  });
  if (!transacao) return res.status(404).json({ mensagem: 'Movimentação não encontrada.' });
  res.json(transacao);
}));

router.delete('/:id', rotaAsync(async (req, res) => {
  const transacao = await Transacao.findByIdAndDelete(req.params.id);
  if (!transacao) return res.status(404).json({ mensagem: 'Movimentação não encontrada.' });
  res.json({ mensagem: 'Movimentação removida com sucesso.', id: req.params.id });
}));

module.exports = router;
