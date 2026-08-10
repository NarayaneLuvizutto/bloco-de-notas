const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { randomUUID } = require('node:crypto');
const database = require('../models/memory-database');
const AppError = require('../utils/app-error');
const { password, requiredString, validEmail } = require('../utils/validators');

const jwtSecret = process.env.JWT_SECRET || 'desenvolvimento-altere-esta-chave';
const jwtExpiresIn = process.env.JWT_EXPIRES_IN || '1h';

function publicUser(usuario) {
  return { id: usuario.id, nome: usuario.nome, email: usuario.email };
}

async function cadastrar({ nome, email, senha }) {
  const usuarioNome = requiredString(nome, 'nome');
  const usuarioEmail = validEmail(email);
  const usuarioSenha = password(senha);

  if (database.usuarios.some((usuario) => usuario.email === usuarioEmail)) {
    throw new AppError(409, 'Já existe um usuário cadastrado com este e-mail.');
  }

  const usuario = {
    id: randomUUID(),
    nome: usuarioNome,
    email: usuarioEmail,
    senhaHash: await bcrypt.hash(usuarioSenha, 10)
  };

  database.usuarios.push(usuario);
  return publicUser(usuario);
}

async function login({ email, senha }) {
  const usuarioEmail = validEmail(email);
  const usuarioSenha = requiredString(senha, 'senha');
  const usuario = database.usuarios.find((item) => item.email === usuarioEmail);

  if (!usuario || !(await bcrypt.compare(usuarioSenha, usuario.senhaHash))) {
    throw new AppError(401, 'E-mail ou senha inválidos.');
  }

  const token = jwt.sign({ sub: usuario.id }, jwtSecret, { expiresIn: jwtExpiresIn });
  return { token, usuario: publicUser(usuario) };
}

function obterUsuarioAutenticado(token) {
  try {
    const { sub: usuarioId } = jwt.verify(token, jwtSecret);
    const usuario = database.usuarios.find((item) => item.id === usuarioId);
    if (!usuario) throw new Error('Usuário não encontrado');
    return publicUser(usuario);
  } catch {
    throw new AppError(401, 'Token ausente, inválido ou expirado.');
  }
}

module.exports = { cadastrar, login, obterUsuarioAutenticado };
