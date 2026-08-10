const notaService = require('../services/nota-service');

function criar(request, response, next) {
  try { response.status(201).json(notaService.criar(request.body, request.usuario.id)); } catch (error) { next(error); }
}

function listar(request, response, next) {
  try { response.json(notaService.listar(request.usuario.id)); } catch (error) { next(error); }
}

function obter(request, response, next) {
  try { response.json(notaService.obter(request.params.notaId, request.usuario.id)); } catch (error) { next(error); }
}

function atualizar(request, response, next) {
  try { response.json(notaService.atualizar(request.params.notaId, request.body, request.usuario.id)); } catch (error) { next(error); }
}

function excluir(request, response, next) {
  try { response.json(notaService.excluir(request.params.notaId, request.usuario.id)); } catch (error) { next(error); }
}

function excluirEmMassa(request, response, next) {
  try { response.json(notaService.excluirEmMassa(request.body, request.usuario.id)); } catch (error) { next(error); }
}

module.exports = { atualizar, criar, excluir, excluirEmMassa, listar, obter };
