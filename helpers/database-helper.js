/**
 * Helper para controle e limpeza do banco de dados em memória nos testes.
 */
const database = require('../src/models/memory-database');

function limparBanco() {
  database.usuarios.length = 0;
  database.notas.length = 0;
}

function obterEstadoBanco() {
  return {
    usuarios: [...database.usuarios],
    notas: [...database.notas]
  };
}

module.exports = {
  limparBanco,
  obterEstadoBanco
};
