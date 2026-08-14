/**
 * Fixture de dados para testes de usuários e autenticação.
 */

function gerarUsuarioValido(sufixo = Date.now()) {
  return {
    nome: `Usuário Teste ${sufixo}`,
    email: `teste_${sufixo}@example.com`,
    senha: 'senha-segura-123'
  };
}

const usuarioValidoPadrao = {
  nome: 'Ana Silva',
  email: 'ana.silva@example.com',
  senha: 'senha-segura-123'
};

const usuariosInvalidos = {
  semNome: {
    email: 'semnome@example.com',
    senha: 'senha-segura-123'
  },
  nomeVazio: {
    nome: '   ',
    email: 'nomevazio@example.com',
    senha: 'senha-segura-123'
  },
  nomeNaoString: {
    nome: 12345,
    email: 'nometipo@example.com',
    senha: 'senha-segura-123'
  },
  semEmail: {
    nome: 'Usuário Sem Email',
    senha: 'senha-segura-123'
  },
  emailVazio: {
    nome: 'Usuário Email Vazio',
    email: '   ',
    senha: 'senha-segura-123'
  },
  emailFormatoInvalido: {
    nome: 'Usuário Email Inválido',
    email: 'email-invalido-sem-arroba',
    senha: 'senha-segura-123'
  },
  emailSemDominio: {
    nome: 'Usuário Email Sem Domínio',
    email: 'usuario@semdominio',
    senha: 'senha-segura-123'
  },
  semSenha: {
    nome: 'Usuário Sem Senha',
    email: 'semsenha@example.com'
  },
  senhaCurta: {
    nome: 'Usuário Senha Curta',
    email: 'senhacurta@example.com',
    senha: '123'
  },
  senhaVazia: {
    nome: 'Usuário Senha Vazia',
    email: 'senhavazia@example.com',
    senha: '     '
  }
};

const loginsInvalidos = {
  semEmail: {
    senha: 'senha-segura-123'
  },
  emailInvalido: {
    email: 'email-invalido',
    senha: 'senha-segura-123'
  },
  semSenha: {
    email: 'usuario@example.com'
  },
  senhaVazia: {
    email: 'usuario@example.com',
    senha: '   '
  },
  senhaIncorreta: {
    email: 'ana.silva@example.com',
    senha: 'senha-totalmente-errada'
  },
  emailInexistente: {
    email: 'inexistente_9999@example.com',
    senha: 'senha-segura-123'
  }
};

module.exports = {
  gerarUsuarioValido,
  usuarioValidoPadrao,
  usuariosInvalidos,
  loginsInvalidos
};
