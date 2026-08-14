const { expect } = require('chai');
const { cadastrarUsuario } = require('../helpers/auth-helper');
const { limparBanco } = require('../helpers/database-helper');
const {
  gerarUsuarioValido,
  usuarioValidoPadrao,
  usuariosInvalidos
} = require('../fixtures/usuario-fixture');

describe('POST /usuarios - Cadastro de Usuários', () => {
  beforeEach(() => {
    limparBanco();
  });

  describe('Cenários Positivos', () => {
    it('Deve cadastrar um novo usuário com sucesso retornando status 201 e dados do usuário sem expor senha', async () => {
      const payload = gerarUsuarioValido();

      const response = await cadastrarUsuario(payload);

      expect(response.status).to.equal(201);
      expect(response.body).to.be.an('object');
      expect(response.body).to.have.property('id').that.is.a('string');
      expect(response.body).to.have.property('nome', payload.nome);
      expect(response.body).to.have.property('email', payload.email.toLowerCase());
      expect(response.body).to.not.have.property('senha');
      expect(response.body).to.not.have.property('senhaHash');
    });

    it('Deve cadastrar usuário com dados padrão e normalizar e-mail em minúsculas', async () => {
      const payload = {
        nome: 'Maria Teste',
        email: 'MARIA.TESTE@EXAMPLE.COM',
        senha: 'senha-segura-123'
      };

      const response = await cadastrarUsuario(payload);

      expect(response.status).to.equal(201);
      expect(response.body.email).to.equal('maria.teste@example.com');
    });
  });

  describe('Cenários Negativos', () => {
    it('Deve retornar 400 quando o campo "nome" não for informado', async () => {
      const response = await cadastrarUsuario(usuariosInvalidos.semNome);

      expect(response.status).to.equal(400);
      expect(response.body).to.be.an('object');
      expect(response.body).to.have.property('mensagem', "O campo 'nome' é obrigatório.");
    });

    it('Deve retornar 400 quando o campo "nome" for vazio ou apenas espaços', async () => {
      const response = await cadastrarUsuario(usuariosInvalidos.nomeVazio);

      expect(response.status).to.equal(400);
      expect(response.body).to.have.property('mensagem', "O campo 'nome' é obrigatório.");
    });

    it('Deve retornar 400 quando o campo "nome" não for do tipo string', async () => {
      const response = await cadastrarUsuario(usuariosInvalidos.nomeNaoString);

      expect(response.status).to.equal(400);
      expect(response.body).to.have.property('mensagem', "O campo 'nome' é obrigatório.");
    });

    it('Deve retornar 400 quando o campo "email" não for informado', async () => {
      const response = await cadastrarUsuario(usuariosInvalidos.semEmail);

      expect(response.status).to.equal(400);
      expect(response.body).to.have.property('mensagem', "O campo 'email' é obrigatório.");
    });

    it('Deve retornar 400 quando o campo "email" tiver formato inválido sem @', async () => {
      const response = await cadastrarUsuario(usuariosInvalidos.emailFormatoInvalido);

      expect(response.status).to.equal(400);
      expect(response.body).to.have.property('mensagem', "O campo 'email' deve ser válido.");
    });

    it('Deve retornar 400 quando o campo "email" tiver formato sem domínio válido', async () => {
      const response = await cadastrarUsuario(usuariosInvalidos.emailSemDominio);

      expect(response.status).to.equal(400);
      expect(response.body).to.have.property('mensagem', "O campo 'email' deve ser válido.");
    });

    it('Deve retornar 400 quando o campo "senha" não for informado', async () => {
      const response = await cadastrarUsuario(usuariosInvalidos.semSenha);

      expect(response.status).to.equal(400);
      expect(response.body).to.have.property('mensagem', "O campo 'senha' é obrigatório.");
    });

    it('Deve retornar 400 quando o campo "senha" contiver menos de 6 caracteres', async () => {
      const response = await cadastrarUsuario(usuariosInvalidos.senhaCurta);

      expect(response.status).to.equal(400);
      expect(response.body).to.have.property('mensagem', "O campo 'senha' deve conter pelo menos 6 caracteres.");
    });

    it('Deve retornar 400 quando o campo "senha" for composto apenas de espaços', async () => {
      const response = await cadastrarUsuario(usuariosInvalidos.senhaVazia);

      expect(response.status).to.equal(400);
      expect(response.body).to.have.property('mensagem', "O campo 'senha' é obrigatório.");
    });

    it('Deve retornar 409 quando tentar cadastrar um usuário com e-mail já existente', async () => {
      // Primeiro cadastro com sucesso
      const primeiroCadastro = await cadastrarUsuario(usuarioValidoPadrao);
      expect(primeiroCadastro.status).to.equal(201);

      // Tentativa de duplicidade
      const respostaDuplicada = await cadastrarUsuario(usuarioValidoPadrao);

      expect(respostaDuplicada.status).to.equal(409);
      expect(respostaDuplicada.body).to.be.an('object');
      expect(respostaDuplicada.body).to.have.property('mensagem', 'Já existe um usuário cadastrado com este e-mail.');
    });
  });
});
