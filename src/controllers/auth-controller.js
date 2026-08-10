const authService = require('../services/auth-service');

async function cadastrar(request, response, next) {
  try {
    const usuario = await authService.cadastrar(request.body);
    response.status(201).json(usuario);
  } catch (error) {
    next(error);
  }
}

async function login(request, response, next) {
  try {
    response.json(await authService.login(request.body));
  } catch (error) {
    next(error);
  }
}

module.exports = { cadastrar, login };
