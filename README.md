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
