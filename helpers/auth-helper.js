/**
 * Helper para operações de usuário e autenticação com Supertest.
 */
const request = require('supertest');
const app = require('../src/app');
const { gerarUsuarioValido } = require('../fixtures/usuario-fixture');

function cadastrarUsuario(dadosUsuario) {
  return request(app)
    .post('/usuarios')
    .send(dadosUsuario);
}

function fazerLogin(credenciais) {
  return request(app)
    .post('/auth/login')
    .send(credenciais);
}

async function criarUsuarioEAutenticar(dadosCustomizados = null) {
  const usuario = dadosCustomizados || gerarUsuarioValido();
  const cadastroRes = await cadastrarUsuario(usuario);
  
  if (cadastroRes.status !== 201) {
    throw new Error(`Falha ao cadastrar usuário no helper: ${JSON.stringify(cadastroRes.body)}`);
  }

  const loginRes = await fazerLogin({ email: usuario.email, senha: usuario.senha });
  
  if (loginRes.status !== 200) {
    throw new Error(`Falha ao autenticar usuário no helper: ${JSON.stringify(loginRes.body)}`);
  }

  return {
    usuario: cadastroRes.body,
    token: loginRes.body.token,
    credenciais: usuario
  };
}

module.exports = {
  cadastrarUsuario,
  fazerLogin,
  criarUsuarioEAutenticar
};
