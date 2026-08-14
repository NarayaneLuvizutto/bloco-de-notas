/**
 * Helper para operações de gerenciamento de notas com Supertest.
 */
const request = require('supertest');
const app = require('../src/app');

function formatarAuthHeader(token) {
  if (token === undefined) return {};
  if (token === null) return { Authorization: '' };
  if (typeof token === 'string' && token.startsWith('Bearer ')) return { Authorization: token };
  return { Authorization: `Bearer ${token}` };
}

function criarNota(token, dadosNota) {
  const req = request(app).post('/notas');
  const headers = formatarAuthHeader(token);
  if (headers.Authorization !== undefined) {
    req.set('Authorization', headers.Authorization);
  }
  return req.send(dadosNota);
}

function listarNotas(token) {
  const req = request(app).get('/notas');
  const headers = formatarAuthHeader(token);
  if (headers.Authorization !== undefined) {
    req.set('Authorization', headers.Authorization);
  }
  return req;
}

function obterNotaPorId(token, notaId) {
  const req = request(app).get(`/notas/${notaId}`);
  const headers = formatarAuthHeader(token);
  if (headers.Authorization !== undefined) {
    req.set('Authorization', headers.Authorization);
  }
  return req;
}

function atualizarNota(token, notaId, dados) {
  const req = request(app).put(`/notas/${notaId}`);
  const headers = formatarAuthHeader(token);
  if (headers.Authorization !== undefined) {
    req.set('Authorization', headers.Authorization);
  }
  return req.send(dados);
}

function excluirNota(token, notaId) {
  const req = request(app).delete(`/notas/${notaId}`);
  const headers = formatarAuthHeader(token);
  if (headers.Authorization !== undefined) {
    req.set('Authorization', headers.Authorization);
  }
  return req;
}

function excluirNotasEmMassa(token, body) {
  const req = request(app).delete('/notas');
  const headers = formatarAuthHeader(token);
  if (headers.Authorization !== undefined) {
    req.set('Authorization', headers.Authorization);
  }
  return req.send(body);
}

module.exports = {
  criarNota,
  listarNotas,
  obterNotaPorId,
  atualizarNota,
  excluirNota,
  excluirNotasEmMassa
};
