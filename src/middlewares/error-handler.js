function notFoundHandler(_request, _response, next) {
  const error = new Error('Rota não encontrada.');
  error.statusCode = 404;
  next(error);
}

function errorHandler(error, _request, response, _next) {
  if (error instanceof SyntaxError && 'body' in error) {
    return response.status(400).json({ mensagem: 'JSON inválido.' });
  }

  const statusCode = error.statusCode || 500;
  const mensagem = statusCode === 500 ? 'Erro interno do servidor.' : error.message;
  return response.status(statusCode).json({ mensagem });
}

module.exports = { errorHandler, notFoundHandler };
