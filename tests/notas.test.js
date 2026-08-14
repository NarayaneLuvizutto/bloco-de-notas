const { expect } = require('chai');
const { criarUsuarioEAutenticar } = require('../helpers/auth-helper');
const {
  criarNota,
  listarNotas,
  obterNotaPorId,
  atualizarNota,
  excluirNota,
  excluirNotasEmMassa
} = require('../helpers/nota-helper');
const { limparBanco } = require('../helpers/database-helper');
const {
  gerarNotaValida,
  notaValidaPadrao,
  notasInvalidas,
  atualizacoesValidas,
  atualizacoesInvalidas,
  exclusaoEmMassaCenarios,
  limitesCaracteres
} = require('../fixtures/nota-fixture');

describe('API de Notas - /notas', () => {
  let usuarioPrincipal;
  let usuarioSecundario;

  beforeEach(async () => {
    limparBanco();
    usuarioPrincipal = await criarUsuarioEAutenticar();
    usuarioSecundario = await criarUsuarioEAutenticar();
  });

  describe('POST /notas - Criação de Nota', () => {
    describe('Cenários Positivos', () => {
      it('Deve criar uma nota com sucesso retornando status 201 e os dados da nota', async () => {
        const payload = {
          titulo: 'Lista de compras',
          detalhes: 'Café, frutas e pão.'
        };

        const response = await criarNota(usuarioPrincipal.token, payload);

        expect(response.status).to.equal(201);
        expect(response.body).to.be.an('object');
        expect(response.body).to.have.property('id').that.is.a('string');
        expect(response.body).to.have.property('titulo', payload.titulo);
        expect(response.body).to.have.property('detalhes', payload.detalhes);
        expect(response.body).to.have.property('criadoEm').that.is.a('string');
        expect(response.body).to.have.property('atualizadoEm').that.is.a('string');
        expect(response.body).to.not.have.property('usuarioId'); // Não deve vazar propriedade interna
      });

      it('Cenário Positivo: os campos título e detalhes devem aceitar até 2000 caracteres', async () => {
        const payload = limitesCaracteres.nota2000Caracteres;
        const response = await criarNota(usuarioPrincipal.token, payload);

        expect(response.status).to.equal(201);
        expect(response.body).to.be.an('object');
        expect(response.body).to.have.property('id').that.is.a('string');
        expect(response.body).to.have.property('titulo', payload.titulo);
        expect(response.body).to.have.property('detalhes', payload.detalhes);
        expect(response.body.titulo.length).to.equal(2000);
        expect(response.body.detalhes.length).to.equal(2000);
      });
    });

    describe('Cenários Negativos', () => {
      it('Cenário Negativo: o sistema não deve aceitar mais que 2000 caracteres nos campos de título e detalhes', async () => {
        const payload = limitesCaracteres.notaMaisDe2000Caracteres;
        const response = await criarNota(usuarioPrincipal.token, payload);

        // Espera-se que a API rejeite com 400 Bad Request ao ultrapassar o limite de 2000 caracteres.
        // Como a API atual não valida maxLength, este teste falhará propositalmente evidenciando a ausência da validação.
        expect(response.status).to.equal(400);
        expect(response.body).to.have.property('mensagem');
      });
      it('Deve retornar 400 quando o campo "titulo" não for informado', async () => {
        const response = await criarNota(usuarioPrincipal.token, notasInvalidas.semTitulo);

        expect(response.status).to.equal(400);
        expect(response.body).to.have.property('mensagem', "O campo 'titulo' é obrigatório.");
      });

      it('Deve retornar 400 quando o campo "titulo" for uma string vazia ou apenas espaços', async () => {
        const response = await criarNota(usuarioPrincipal.token, notasInvalidas.tituloVazio);

        expect(response.status).to.equal(400);
        expect(response.body).to.have.property('mensagem', "O campo 'titulo' é obrigatório.");
      });

      it('Deve retornar 400 quando o campo "titulo" não for do tipo string', async () => {
        const response = await criarNota(usuarioPrincipal.token, notasInvalidas.tituloNaoString);

        expect(response.status).to.equal(400);
        expect(response.body).to.have.property('mensagem', "O campo 'titulo' é obrigatório.");
      });

      it('Deve retornar 400 quando o campo "detalhes" não for informado', async () => {
        const response = await criarNota(usuarioPrincipal.token, notasInvalidas.semDetalhes);

        expect(response.status).to.equal(400);
        expect(response.body).to.have.property('mensagem', "O campo 'detalhes' é obrigatório.");
      });

      it('Deve retornar 400 quando o campo "detalhes" for uma string vazia ou apenas espaços', async () => {
        const response = await criarNota(usuarioPrincipal.token, notasInvalidas.detalhesVazio);

        expect(response.status).to.equal(400);
        expect(response.body).to.have.property('mensagem', "O campo 'detalhes' é obrigatório.");
      });

      it('Deve retornar 400 quando o campo "detalhes" não for do tipo string', async () => {
        const response = await criarNota(usuarioPrincipal.token, notasInvalidas.detalhesNaoString);

        expect(response.status).to.equal(400);
        expect(response.body).to.have.property('mensagem', "O campo 'detalhes' é obrigatório.");
      });

      it('Deve retornar 401 quando a requisição for feita sem cabeçalho Authorization', async () => {
        const response = await criarNota(undefined, notaValidaPadrao);

        expect(response.status).to.equal(401);
        expect(response.body).to.have.property('mensagem', 'Token ausente, inválido ou expirado.');
      });

      it('Deve retornar 401 quando o token fornecido for inválido', async () => {
        const response = await criarNota('token_invalido_jwt', notaValidaPadrao);

        expect(response.status).to.equal(401);
        expect(response.body).to.have.property('mensagem', 'Token ausente, inválido ou expirado.');
      });
    });
  });

  describe('GET /notas - Listagem de Notas', () => {
    describe('Cenários Positivos', () => {
      it('Deve retornar status 200 e um array vazio quando o usuário autenticado não possuir notas', async () => {
        const response = await listarNotas(usuarioPrincipal.token);

        expect(response.status).to.equal(200);
        expect(response.body).to.be.an('array').that.is.empty;
      });

      it('Deve retornar status 200 e a lista de notas do usuário autenticado', async () => {
        await criarNota(usuarioPrincipal.token, { titulo: 'Nota 1', detalhes: 'Detalhes 1' });
        await criarNota(usuarioPrincipal.token, { titulo: 'Nota 2', detalhes: 'Detalhes 2' });

        const response = await listarNotas(usuarioPrincipal.token);

        expect(response.status).to.equal(200);
        expect(response.body).to.be.an('array').with.lengthOf(2);
        expect(response.body[0]).to.have.property('titulo', 'Nota 1');
        expect(response.body[1]).to.have.property('titulo', 'Nota 2');
      });

      it('Deve listar apenas as notas pertencentes ao usuário autenticado (isolamento por usuário)', async () => {
        await criarNota(usuarioPrincipal.token, { titulo: 'Nota Usuário 1', detalhes: 'Detalhes 1' });
        await criarNota(usuarioSecundario.token, { titulo: 'Nota Usuário 2', detalhes: 'Detalhes 2' });

        const resUsuario1 = await listarNotas(usuarioPrincipal.token);
        expect(resUsuario1.status).to.equal(200);
        expect(resUsuario1.body).to.have.lengthOf(1);
        expect(resUsuario1.body[0].titulo).to.equal('Nota Usuário 1');

        const resUsuario2 = await listarNotas(usuarioSecundario.token);
        expect(resUsuario2.status).to.equal(200);
        expect(resUsuario2.body).to.have.lengthOf(1);
        expect(resUsuario2.body[0].titulo).to.equal('Nota Usuário 2');
      });
    });

    describe('Cenários Negativos', () => {
      it('Deve retornar 401 ao tentar listar notas sem autenticação', async () => {
        const response = await listarNotas(undefined);

        expect(response.status).to.equal(401);
        expect(response.body).to.have.property('mensagem', 'Token ausente, inválido ou expirado.');
      });

      it('Deve retornar 401 ao tentar listar notas com token inválido', async () => {
        const response = await listarNotas('token_falso');

        expect(response.status).to.equal(401);
        expect(response.body).to.have.property('mensagem', 'Token ausente, inválido ou expirado.');
      });
    });
  });

  describe('GET /notas/:notaId - Consulta de Nota por ID', () => {
    let notaCriada;

    beforeEach(async () => {
      const res = await criarNota(usuarioPrincipal.token, notaValidaPadrao);
      notaCriada = res.body;
    });

    describe('Cenários Positivos', () => {
      it('Deve consultar uma nota existente com sucesso retornando status 200 e dados da nota', async () => {
        const response = await obterNotaPorId(usuarioPrincipal.token, notaCriada.id);

        expect(response.status).to.equal(200);
        expect(response.body).to.be.an('object');
        expect(response.body).to.have.property('id', notaCriada.id);
        expect(response.body).to.have.property('titulo', notaCriada.titulo);
        expect(response.body).to.have.property('detalhes', notaCriada.detalhes);
        expect(response.body).to.have.property('criadoEm', notaCriada.criadoEm);
        expect(response.body).to.have.property('atualizadoEm', notaCriada.atualizadoEm);
      });
    });

    describe('Cenários Negativos', () => {
      it('Deve retornar 404 quando o identificador da nota não existir', async () => {
        const response = await obterNotaPorId(usuarioPrincipal.token, 'id-inexistente-12345');

        expect(response.status).to.equal(404);
        expect(response.body).to.have.property('mensagem', 'Nota não encontrada.');
      });

      it('Deve retornar 404 ao tentar consultar uma nota que pertence a outro usuário', async () => {
        const response = await obterNotaPorId(usuarioSecundario.token, notaCriada.id);

        expect(response.status).to.equal(404);
        expect(response.body).to.have.property('mensagem', 'Nota não encontrada.');
      });

      it('Deve retornar 401 quando a consulta for realizada sem autenticação', async () => {
        const response = await obterNotaPorId(undefined, notaCriada.id);

        expect(response.status).to.equal(401);
        expect(response.body).to.have.property('mensagem', 'Token ausente, inválido ou expirado.');
      });
    });
  });

  describe('PUT /notas/:notaId - Atualização de Nota', () => {
    let notaCriada;

    beforeEach(async () => {
      const res = await criarNota(usuarioPrincipal.token, notaValidaPadrao);
      notaCriada = res.body;
    });

    describe('Cenários Positivos', () => {
      it('Deve atualizar somente o título com sucesso retornando status 200', async () => {
        const payload = atualizacoesValidas.apenasTitulo;
        const response = await atualizarNota(usuarioPrincipal.token, notaCriada.id, payload);

        expect(response.status).to.equal(200);
        expect(response.body).to.have.property('id', notaCriada.id);
        expect(response.body).to.have.property('titulo', payload.titulo);
        expect(response.body).to.have.property('detalhes', notaCriada.detalhes);
        expect(response.body).to.have.property('atualizadoEm');
      });

      it('Deve atualizar somente os detalhes com sucesso retornando status 200', async () => {
        const payload = atualizacoesValidas.apenasDetalhes;
        const response = await atualizarNota(usuarioPrincipal.token, notaCriada.id, payload);

        expect(response.status).to.equal(200);
        expect(response.body).to.have.property('id', notaCriada.id);
        expect(response.body).to.have.property('titulo', notaCriada.titulo);
        expect(response.body).to.have.property('detalhes', payload.detalhes);
      });

      it('Deve atualizar título e detalhes simultaneamente com sucesso retornando status 200', async () => {
        const payload = atualizacoesValidas.ambos;
        const response = await atualizarNota(usuarioPrincipal.token, notaCriada.id, payload);

        expect(response.status).to.equal(200);
        expect(response.body).to.have.property('id', notaCriada.id);
        expect(response.body).to.have.property('titulo', payload.titulo);
        expect(response.body).to.have.property('detalhes', payload.detalhes);
      });

      it('Cenário Positivo: deve atualizar nota aceitando até 2000 caracteres nos campos de título e detalhes', async () => {
        const payload = {
          titulo: limitesCaracteres.titulo2000,
          detalhes: limitesCaracteres.detalhes2000
        };
        const response = await atualizarNota(usuarioPrincipal.token, notaCriada.id, payload);

        expect(response.status).to.equal(200);
        expect(response.body).to.have.property('id', notaCriada.id);
        expect(response.body).to.have.property('titulo', payload.titulo);
        expect(response.body).to.have.property('detalhes', payload.detalhes);
        expect(response.body.titulo.length).to.equal(2000);
        expect(response.body.detalhes.length).to.equal(2000);
      });
    });

    describe('Cenários Negativos', () => {
      it('Cenário Negativo: o sistema não deve aceitar mais que 2000 caracteres na atualização de título e detalhes', async () => {
        const payload = {
          titulo: limitesCaracteres.tituloMaisDe2000,
          detalhes: limitesCaracteres.detalhesMaisDe2000
        };
        const response = await atualizarNota(usuarioPrincipal.token, notaCriada.id, payload);

        // Espera-se que a API rejeite com 400 Bad Request ao ultrapassar o limite de 2000 caracteres.
        expect(response.status).to.equal(400);
        expect(response.body).to.have.property('mensagem');
      });
      it('Deve retornar 400 quando nenhum campo for enviado para atualização (body vazio)', async () => {
        const response = await atualizarNota(usuarioPrincipal.token, notaCriada.id, atualizacoesInvalidas.bodyVazio);

        expect(response.status).to.equal(400);
        expect(response.body).to.have.property('mensagem', "Informe ao menos um dos campos: 'titulo' ou 'detalhes'.");
      });

      it('Deve retornar 400 quando o campo "titulo" for atualizado com valor em branco', async () => {
        const response = await atualizarNota(usuarioPrincipal.token, notaCriada.id, atualizacoesInvalidas.tituloVazio);

        expect(response.status).to.equal(400);
        expect(response.body).to.have.property('mensagem', "O campo 'titulo' é obrigatório.");
      });

      it('Deve retornar 400 quando o campo "detalhes" for atualizado com valor em branco', async () => {
        const response = await atualizarNota(usuarioPrincipal.token, notaCriada.id, atualizacoesInvalidas.detalhesVazio);

        expect(response.status).to.equal(400);
        expect(response.body).to.have.property('mensagem', "O campo 'detalhes' é obrigatório.");
      });

      it('Deve retornar 404 ao tentar atualizar uma nota com ID inexistente', async () => {
        const response = await atualizarNota(usuarioPrincipal.token, 'id-inexistente', { titulo: 'Novo' });

        expect(response.status).to.equal(404);
        expect(response.body).to.have.property('mensagem', 'Nota não encontrada.');
      });

      it('Deve retornar 404 ao tentar atualizar uma nota pertencente a outro usuário', async () => {
        const response = await atualizarNota(usuarioSecundario.token, notaCriada.id, { titulo: 'Tentativa Hacker' });

        expect(response.status).to.equal(404);
        expect(response.body).to.have.property('mensagem', 'Nota não encontrada.');
      });

      it('Deve retornar 401 ao tentar atualizar nota sem autenticação', async () => {
        const response = await atualizarNota(undefined, notaCriada.id, { titulo: 'Sem Auth' });

        expect(response.status).to.equal(401);
        expect(response.body).to.have.property('mensagem', 'Token ausente, inválido ou expirado.');
      });
    });
  });

  describe('DELETE /notas/:notaId - Exclusão Individual de Nota', () => {
    let notaCriada;

    beforeEach(async () => {
      const res = await criarNota(usuarioPrincipal.token, notaValidaPadrao);
      notaCriada = res.body;
    });

    describe('Cenários Positivos', () => {
      it('Deve excluir a nota existente com sucesso retornando status 200 e mensagem de confirmação', async () => {
        const response = await excluirNota(usuarioPrincipal.token, notaCriada.id);

        expect(response.status).to.equal(200);
        expect(response.body).to.deep.equal({ mensagem: 'Nota excluída com sucesso.' });

        // Verifica que a nota realmente não existe mais
        const consulta = await obterNotaPorId(usuarioPrincipal.token, notaCriada.id);
        expect(consulta.status).to.equal(404);
      });
    });

    describe('Cenários Negativos', () => {
      it('Deve retornar 404 ao tentar excluir nota com ID inexistente', async () => {
        const response = await excluirNota(usuarioPrincipal.token, 'id-inexistente');

        expect(response.status).to.equal(404);
        expect(response.body).to.have.property('mensagem', 'Nota não encontrada.');
      });

      it('Deve retornar 404 ao tentar excluir nota de outro usuário', async () => {
        const response = await excluirNota(usuarioSecundario.token, notaCriada.id);

        expect(response.status).to.equal(404);
        expect(response.body).to.have.property('mensagem', 'Nota não encontrada.');

        // Garante que a nota do usuário original continua existindo
        const consulta = await obterNotaPorId(usuarioPrincipal.token, notaCriada.id);
        expect(consulta.status).to.equal(200);
      });

      it('Deve retornar 401 ao tentar excluir nota sem autenticação', async () => {
        const response = await excluirNota(undefined, notaCriada.id);

        expect(response.status).to.equal(401);
        expect(response.body).to.have.property('mensagem', 'Token ausente, inválido ou expirado.');
      });
    });
  });

  describe('DELETE /notas - Exclusão de Notas em Massa', () => {
    let nota1, nota2, nota3;

    beforeEach(async () => {
      const res1 = await criarNota(usuarioPrincipal.token, { titulo: 'Nota 1', detalhes: 'Detalhes 1' });
      const res2 = await criarNota(usuarioPrincipal.token, { titulo: 'Nota 2', detalhes: 'Detalhes 2' });
      const res3 = await criarNota(usuarioPrincipal.token, { titulo: 'Nota 3', detalhes: 'Detalhes 3' });
      nota1 = res1.body;
      nota2 = res2.body;
      nota3 = res3.body;
    });

    describe('Cenários Positivos', () => {
      it('Deve excluir múltiplas notas com sucesso retornando status 200 e a quantidade excluída', async () => {
        const payload = { ids: [nota1.id, nota2.id] };

        const response = await excluirNotasEmMassa(usuarioPrincipal.token, payload);

        expect(response.status).to.equal(200);
        expect(response.body).to.deep.equal({
          mensagem: 'Notas excluídas com sucesso.',
          quantidadeExcluida: 2
        });

        // Verifica que apenas a nota 3 restou
        const listagem = await listarNotas(usuarioPrincipal.token);
        expect(listagem.status).to.equal(200);
        expect(listagem.body).to.have.lengthOf(1);
        expect(listagem.body[0].id).to.equal(nota3.id);
      });
    });

    describe('Cenários Negativos', () => {
      it('Deve retornar 400 quando o campo "ids" não for informado', async () => {
        const response = await excluirNotasEmMassa(usuarioPrincipal.token, exclusaoEmMassaCenarios.semCampoIds);

        expect(response.status).to.equal(400);
        expect(response.body).to.have.property('mensagem', "O campo 'ids' deve ser uma lista não vazia de identificadores.");
      });

      it('Deve retornar 400 quando o campo "ids" não for um array', async () => {
        const response = await excluirNotasEmMassa(usuarioPrincipal.token, exclusaoEmMassaCenarios.idsNaoArray);

        expect(response.status).to.equal(400);
        expect(response.body).to.have.property('mensagem', "O campo 'ids' deve ser uma lista não vazia de identificadores.");
      });

      it('Deve retornar 400 quando o campo "ids" for um array vazio', async () => {
        const response = await excluirNotasEmMassa(usuarioPrincipal.token, exclusaoEmMassaCenarios.idsArrayVazio);

        expect(response.status).to.equal(400);
        expect(response.body).to.have.property('mensagem', "O campo 'ids' deve ser uma lista não vazia de identificadores.");
      });

      it('Deve retornar 400 quando o array de "ids" contiver elementos não-string', async () => {
        const response = await excluirNotasEmMassa(usuarioPrincipal.token, exclusaoEmMassaCenarios.idsComElementoNaoString);

        expect(response.status).to.equal(400);
        expect(response.body).to.have.property('mensagem', "O campo 'ids' deve ser uma lista não vazia de identificadores.");
      });

      it('Deve retornar 400 quando o array de "ids" contiver itens em branco', async () => {
        const response = await excluirNotasEmMassa(usuarioPrincipal.token, exclusaoEmMassaCenarios.idsComElementoEmBranco);

        expect(response.status).to.equal(400);
        expect(response.body).to.have.property('mensagem', "O campo 'ids' deve ser uma lista não vazia de identificadores.");
      });

      it('Deve retornar 400 quando houver identificadores duplicados no array "ids"', async () => {
        const payload = exclusaoEmMassaCenarios.idsDuplicados(nota1.id);
        const response = await excluirNotasEmMassa(usuarioPrincipal.token, payload);

        expect(response.status).to.equal(400);
        expect(response.body).to.have.property('mensagem', "O campo 'ids' não pode conter identificadores repetidos.");
      });

      it('Deve retornar 404 quando um dos identificadores informados for inexistente', async () => {
        const payload = { ids: [nota1.id, 'id-inexistente-123'] };
        const response = await excluirNotasEmMassa(usuarioPrincipal.token, payload);

        expect(response.status).to.equal(404);
        expect(response.body).to.have.property('mensagem', 'Nota não encontrada.');
      });

      it('Deve retornar 404 quando a lista contiver nota pertencente a outro usuário', async () => {
        const notaOutroUsuario = await criarNota(usuarioSecundario.token, { titulo: 'Outro', detalhes: 'Outro' });

        const payload = { ids: [nota1.id, notaOutroUsuario.body.id] };
        const response = await excluirNotasEmMassa(usuarioPrincipal.token, payload);

        expect(response.status).to.equal(404);
        expect(response.body).to.have.property('mensagem', 'Nota não encontrada.');
      });

      it('Deve retornar 401 ao tentar exclusão em massa sem autenticação', async () => {
        const response = await excluirNotasEmMassa(undefined, { ids: [nota1.id] });

        expect(response.status).to.equal(401);
        expect(response.body).to.have.property('mensagem', 'Token ausente, inválido ou expirado.');
      });
    });
  });
});
