const AppError = require('./app-error');

function requiredString(value, field) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new AppError(400, `O campo '${field}' é obrigatório.`);
  }

  return value.trim();
}

function validEmail(value) {
  const email = requiredString(value, 'email').toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    throw new AppError(400, "O campo 'email' deve ser válido.");
  }

  return email;
}

function password(value) {
  const senha = requiredString(value, 'senha');
  if (senha.length < 6) {
    throw new AppError(400, "O campo 'senha' deve conter pelo menos 6 caracteres.");
  }

  return senha;
}

module.exports = { password, requiredString, validEmail };
