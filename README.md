# Bloco de Notas

Aplicação web para criar e organizar notas pessoais. O projeto reúne uma API REST e um front-end responsivo no mesmo repositório.

Cada pessoa usuária pode criar uma conta, autenticar-se e gerenciar somente as próprias notas.

## Tecnologias

- JavaScript
- Node.js e Express
- HTML e CSS responsivos
- JSON Web Token (JWT)
- Swagger / OpenAPI
- Banco de dados em memória
- Mocha, Supertest e Chai (Automação de Testes)

## Funcionalidades

### Interface web

- Cadastro e login de usuários;
- Sessão autenticada armazenada localmente no navegador;
- Criação, listagem, edição e exclusão de notas;
- Seleção e exclusão de várias notas simultaneamente;
- Modais internos para confirmações e mensagens de erro;
- Títulos e descrições extensos são truncados nos cartões de nota;
- Layout responsivo com a cor base `#14C9BA`.

### API

- Autenticação JWT;
- CRUD de notas protegidas por autenticação;
- Garantia de que cada usuário acessa somente as próprias notas;
- Documentação interativa via Swagger.

## Estrutura do projeto

```text
fixtures/               # Massas de dados e geradores para os testes
├── usuario-fixture.js  # Payloads válidos e inválidos de usuários e login
└── nota-fixture.js     # Payloads válidos, inválidos e textos longos de notas
helpers/                # Utilitários e wrappers para automação de testes
├── auth-helper.js      # Funções para cadastro, login e obtenção de token
├── database-helper.js  # Limpeza do banco em memória para isolamento
└── nota-helper.js      # Wrappers de requisições Supertest para notas
public/                 # Front-end estático servido pelo Express
├── index.html          # Estrutura da interface
├── styles.css          # Estilos e responsividade
└── app.js              # Integração do front-end com a API
src/
├── controllers/        # Requisições e respostas HTTP
├── middlewares/        # Autenticação JWT e tratamento de erros
├── models/             # Dados mantidos em memória
├── routes/             # Rotas da API
├── services/           # Regras de negócio
├── app.js              # Configuração do Express e arquivos estáticos
├── server.js           # Inicialização da aplicação
└── swagger-server.js   # Inicialização da documentação Swagger
tests/                  # Suítes de testes automatizados
├── auth.test.js        # Testes de autenticação e login (/auth/login)
├── notas.test.js       # Testes de CRUD e exclusão em massa (/notas)
└── usuarios.test.js    # Testes de cadastro de usuários (/usuarios)
docs/
└── swagger.yaml        # Especificação OpenAPI
```

## Como executar

### Pré-requisitos

- Node.js 18 ou superior;
- npm.

### Instalação

```bash
npm install
```

### Aplicação web e API

Inicie o servidor na porta `3000`:

```bash
npm start
```

Abra [http://localhost:3000](http://localhost:3000) para utilizar a interface. O front-end usa os mesmos endpoints da API, sem exigir um segundo servidor.

> Os dados são armazenados em memória. Ao reiniciar o servidor, usuários e notas são removidos.

### Swagger

Em outro terminal, inicie a documentação na porta `3001`:

```bash
npm run docs
```

Abra [http://localhost:3001/api-docs](http://localhost:3001/api-docs) para consultar e testar os endpoints. A interface Swagger direciona as requisições para a API em `http://localhost:3000`.

## Endpoints

| Método | Rota | Descrição | Autenticação |
| --- | --- | --- | --- |
| `POST` | `/usuarios` | Cadastra um usuário | Não |
| `POST` | `/auth/login` | Autentica e retorna um JWT | Não |
| `GET` | `/notas` | Lista as notas do usuário | Sim |
| `POST` | `/notas` | Cria uma nota | Sim |
| `DELETE` | `/notas` | Exclui várias notas | Sim |
| `GET` | `/notas/{notaId}` | Consulta uma nota | Sim |
| `PUT` | `/notas/{notaId}` | Atualiza uma nota | Sim |
| `DELETE` | `/notas/{notaId}` | Exclui uma nota | Sim |

## Exemplos de requisição

### Cadastro

```json
{
  "nome": "Ana Silva",
  "email": "ana.silva@example.com",
  "senha": "senha-segura-123"
}
```

### Criação de nota

```json
{
  "titulo": "Lista de compras",
  "detalhes": "Café, frutas e pão."
}
```

### Exclusão em massa

```json
{
  "ids": [
    "42c5f493-8e53-4d15-a232-395d1fd4db0e",
    "01b50bd4-a7f4-4d35-a253-76c1fd3402e3"
  ]
}
```

## Autenticação da API

Após efetuar login, envie o token retornado no cabeçalho das rotas protegidas:

```http
Authorization: Bearer <seu-token-jwt>
```

As variáveis de ambiente `JWT_SECRET` e `JWT_EXPIRES_IN` podem ser usadas para configurar a chave e a validade do token. O padrão de validade é `1h`.

## Automação de Testes

O projeto conta com uma suíte de testes de integração da API REST desenvolvida com **Mocha**, **Supertest** e **Chai**, cobrindo 100% dos endpoints documentados no Swagger.

### Estrutura de Testes

- **`fixtures/`**: Massas de dados e geradores dinâmicos para usuários, autenticação e notas (incluindo testes de limites com mais de 3.000 caracteres nos campos de título e detalhes).
- **`helpers/`**:
  - `database-helper.js`: Garante a limpeza do banco de dados em memória antes de cada teste, mantendo os cenários completamente isolados e determinísticos.
  - `auth-helper.js`: Utilitários para cadastro, autenticação e obtenção de token JWT.
  - `nota-helper.js`: Utilitários para chamadas aos endpoints de notas com e sem token de autorização.
- **`tests/`**:
  - `usuarios.test.js`: Cadastro de usuários, campos obrigatórios, regras de e-mail e senha, e controle de duplicidade.
  - `auth.test.js`: Autenticação e login, geração de JWT e validações de credenciais.
  - `notas.test.js`: Operações de CRUD de notas, isolamento entre contas de usuários, consultas por ID, atualizações parciais/completas, limites de caracteres (> 3000 caracteres) e exclusão unitária e em massa.

### Estratégia de Testes

- **Cenários Positivos**: Validação de códigos de status de sucesso (`200 OK`, `201 Created`), formato e integridade do body retornado (estruturas JSON, campos esperados e não vazamento de senhas/hashes/chaves internas).
- **Cenários Negativos**: Validação de códigos de erro (`400 Bad Request`, `401 Unauthorized`, `404 Not Found`, `409 Conflict`) e mensagens de erro descritivas para campos ausentes, tipos inválidos, tokens inexistentes ou expirados e tentativas de acesso não autorizado a dados de outros usuários.

### Executando os Testes

Para executar toda a suíte de testes automatizados:

```bash
npm test
```

