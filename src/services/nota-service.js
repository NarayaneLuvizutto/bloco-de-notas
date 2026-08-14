const { randomUUID } = require('node:crypto');
const database = require('../models/memory-database');
const AppError = require('../utils/app-error');
const { requiredString } = require('../utils/validators');

const NOTA_MAX_LENGTH = 1000;

function requiredNoteField(value, field) {
  const texto = requiredString(value, field);
  if (texto.length > NOTA_MAX_LENGTH) {
    throw new AppError(400, `O campo '${field}' deve conter no máximo ${NOTA_MAX_LENGTH} caracteres.`);
  }

  return texto;
}

function publicNota(nota) {
  const { usuarioId, ...notaPublica } = nota;
  return notaPublica;
}

function findOwnNote(notaId, usuarioId) {
  const nota = database.notas.find((item) => item.id === notaId && item.usuarioId === usuarioId);
  if (!nota) throw new AppError(404, 'Nota não encontrada.');
  return nota;
}

function criar({ titulo, detalhes }, usuarioId) {
  const agora = new Date().toISOString();
  const nota = {
    id: randomUUID(),
    titulo: requiredNoteField(titulo, 'titulo'),
    detalhes: requiredNoteField(detalhes, 'detalhes'),
    usuarioId,
    criadoEm: agora,
    atualizadoEm: agora
  };

  database.notas.push(nota);
  return publicNota(nota);
}

function listar(usuarioId) {
  return database.notas.filter((nota) => nota.usuarioId === usuarioId).map(publicNota);
}

function obter(notaId, usuarioId) {
  return publicNota(findOwnNote(notaId, usuarioId));
}

function atualizar(notaId, dados, usuarioId) {
  const nota = findOwnNote(notaId, usuarioId);
  const { titulo, detalhes } = dados;

  if (titulo === undefined && detalhes === undefined) {
    throw new AppError(400, "Informe ao menos um dos campos: 'titulo' ou 'detalhes'.");
  }

  if (titulo !== undefined) nota.titulo = requiredNoteField(titulo, 'titulo');
  if (detalhes !== undefined) nota.detalhes = requiredNoteField(detalhes, 'detalhes');
  nota.atualizadoEm = new Date().toISOString();

  return publicNota(nota);
}

function excluir(notaId, usuarioId) {
  const nota = findOwnNote(notaId, usuarioId);
  database.notas.splice(database.notas.indexOf(nota), 1);
  return { mensagem: 'Nota excluída com sucesso.' };
}

function excluirEmMassa({ ids }, usuarioId) {
  if (!Array.isArray(ids) || ids.length === 0 || ids.some((id) => typeof id !== 'string' || !id.trim())) {
    throw new AppError(400, "O campo 'ids' deve ser uma lista não vazia de identificadores.");
  }

  if (new Set(ids).size !== ids.length) {
    throw new AppError(400, "O campo 'ids' não pode conter identificadores repetidos.");
  }

  const notas = ids.map((id) => findOwnNote(id, usuarioId));
  for (const nota of notas) database.notas.splice(database.notas.indexOf(nota), 1);

  return { mensagem: 'Notas excluídas com sucesso.', quantidadeExcluida: notas.length };
}

module.exports = { atualizar, criar, excluir, excluirEmMassa, listar, obter };
