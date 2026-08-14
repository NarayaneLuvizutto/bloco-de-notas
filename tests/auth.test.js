const { expect } = require('chai');
const { cadastrarUsuario, fazerLogin } = require('../helpers/auth-helper');
const { limparBanco } = require('../helpers/database-helper');
const {
  usuarioValidoPadrao,
  loginsInvalidos
} = require('../fixtures/usuario-fixture');

describe('POST /auth/login - Autenticação de Usuários', () => {
  beforeEach(async () => {
    limparBanco();
    // Cadastra o usuário padrão para ser utilizado nos testes de login
    await cadastrarUsuario(usuarioValidoPadrao);
  });

  describe('Cenários Positivos', () => {
    it('Deve autenticar o usuário com sucesso retornando status 200, token JWT e dados do usuário', async () => {
      const response = await fazerLogin({
        email: usuarioValidoPadrao.email,
        senha: usuarioValidoPadrao.senha
      });

      expect(response.status).to.equal(200);
      expect(response.body).to.be.an('object');
      expect(response.body).to.have.property('token').that.is.a('string');
      expect(response.body.token.split('.')).to.have.lengthOf(3); // Formato JWT (header.payload.signature)
      
      expect(response.body).to.have.property('usuario').that.is.an('object');
      expect(response.body.usuario).to.have.property('id').that.is.a('string');
      expect(response.body.usuario).to.have.property('nome', usuarioValidoPadrao.nome);
      expect(response.body.usuario).to.have.property('email', usuarioValidoPadrao.email);
      expect(response.body.usuario).to.not.have.property('senha');
      expect(response.body.usuario).to.not.have.property('senhaHash');
    });

    it('Deve realizar login com sucesso mesmo se o e-mail for enviado em letras maiúsculas', async () => {
      const response = await fazerLogin({
        email: usuarioValidoPadrao.email.toUpperCase(),
        senha: usuarioValidoPadrao.senha
      });

      expect(response.status).to.equal(200);
      expect(response.body).to.have.property('token').that.is.a('string');
    });
  });

  describe('Cenários Negativos', () => {
    it('Deve retornar 400 quando o campo "email" não for informado no login', async () => {
      const response = await fazerLogin(loginsInvalidos.semEmail);

      expect(response.status).to.equal(400);
      expect(response.body).to.be.an('object');
      expect(response.body).to.have.property('mensagem', "O campo 'email' é obrigatório.");
    });

    it('Deve retornar 400 quando o campo "email" tiver formato inválido', async () => {
      const response = await fazerLogin(loginsInvalidos.emailInvalido);

      expect(response.status).to.equal(400);
      expect(response.body).to.be.an('object');
      expect(response.body).to.have.property('mensagem', "O campo 'email' deve ser válido.");
    });

    it('Deve retornar 400 quando o campo "senha" não for informado no login', async () => {
      const response = await fazerLogin(loginsInvalidos.semSenha);

      expect(response.status).to.equal(400);
      expect(response.body).to.be.an('object');
      expect(response.body).to.have.property('mensagem', "O campo 'senha' é obrigatório.");
    });

    it('Deve retornar 400 quando o campo "senha" for uma string vazia ou de espaços', async () => {
      const response = await fazerLogin(loginsInvalidos.senhaVazia);

      expect(response.status).to.equal(400);
      expect(response.body).to.have.property('mensagem', "O campo 'senha' é obrigatório.");
    });

    it('Deve retornar 401 quando o e-mail não estiver cadastrado', async () => {
      const response = await fazerLogin(loginsInvalidos.emailInexistente);

      expect(response.status).to.equal(401);
      expect(response.body).to.be.an('object');
      expect(response.body).to.have.property('mensagem', 'E-mail ou senha inválidos.');
    });

    it('Deve retornar 401 quando a senha estiver incorreta', async () => {
      const response = await fazerLogin(loginsInvalidos.senhaIncorreta);

      expect(response.status).to.equal(401);
      expect(response.body).to.be.an('object');
      expect(response.body).to.have.property('mensagem', 'E-mail ou senha inválidos.');
    });
  });
});
