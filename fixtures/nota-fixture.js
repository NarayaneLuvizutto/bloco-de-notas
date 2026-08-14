/**
 * Fixture de dados para testes de criação, atualização e exclusão de notas.
 */

function gerarNotaValida(sufixo = Date.now()) {
  return {
    titulo: `Nota de Teste ${sufixo}`,
    detalhes: `Detalhes descritivos da nota de teste número ${sufixo}.`
  };
}

const notaValidaPadrao = {
  titulo: 'Lista de compras',
  detalhes: 'Café, frutas e pão.'
};

const notasInvalidas = {
  semTitulo: {
    detalhes: 'Detalhes sem título informado'
  },
  tituloVazio: {
    titulo: '   ',
    detalhes: 'Detalhes com título vazio'
  },
  tituloNaoString: {
    titulo: 12345,
    detalhes: 'Detalhes com título numérico'
  },
  semDetalhes: {
    titulo: 'Título sem detalhes informado'
  },
  detalhesVazio: {
    titulo: 'Título com detalhes vazios',
    detalhes: '   '
  },
  detalhesNaoString: {
    titulo: 'Título com detalhes numéricos',
    detalhes: 67890
  },
  bodyVazio: {}
};

const atualizacoesValidas = {
  apenasTitulo: {
    titulo: 'Título Atualizado com Sucesso'
  },
  apenasDetalhes: {
    detalhes: 'Detalhes atualizados com informações complementares.'
  },
  ambos: {
    titulo: 'Título e Detalhes Atualizados',
    detalhes: 'Conteúdo totalmente reformulado e atualizado.'
  }
};

const atualizacoesInvalidas = {
  bodyVazio: {},
  tituloVazio: {
    titulo: '   '
  },
  tituloNaoString: {
    titulo: 99999
  },
  detalhesVazio: {
    detalhes: '   '
  },
  detalhesNaoString: {
    detalhes: false
  }
};

const exclusaoEmMassaCenarios = {
  semCampoIds: {},
  idsNaoArray: {
    ids: 'nao-e-um-array'
  },
  idsArrayVazio: {
    ids: []
  },
  idsComElementoNaoString: {
    ids: [123, 456]
  },
  idsComElementoEmBranco: {
    ids: ['42c5f493-8e53-4d15-a232-395d1fd4db0e', '   ']
  },
  idsDuplicados: (id) => ({
    ids: [id, id]
  })
};

const limitesCaracteres = {
  gerarTexto: (tamanho) => 'A'.repeat(tamanho),
  titulo2000: 'T'.repeat(2000),
  tituloMaisDe2000: 'T'.repeat(2001),
  detalhes2000: 'D'.repeat(2000),
  detalhesMaisDe2000: 'D'.repeat(2001),
  nota2000Caracteres: {
    titulo: 'T'.repeat(2000),
    detalhes: 'D'.repeat(2000)
  },
  notaMaisDe2000Caracteres: {
    titulo: 'T'.repeat(2001),
    detalhes: 'D'.repeat(2001)
  }
};

module.exports = {
  gerarNotaValida,
  notaValidaPadrao,
  notasInvalidas,
  atualizacoesValidas,
  atualizacoesInvalidas,
  exclusaoEmMassaCenarios,
  limitesCaracteres
};
