const { obterUsuarioAutenticado } = require('../services/auth-service');

function authenticate(request, _response, next) {
  try {
    const authorization = request.headers.authorization;
    if (!authorization || !authorization.startsWith('Bearer ')) {
      return next(Object.assign(new Error('Token ausente, inválido ou expirado.'), { statusCode: 401 }));
    }

    request.usuario = obterUsuarioAutenticado(authorization.slice(7));
    return next();
  } catch (error) {
    return next(error);
  }
}

module.exports = authenticate;
