# API Bloco de Notas

API REST para uma aplicação de bloco de notas, semelhante ao Google Keep. O projeto foi criado com apoio de inteligência artificial como base prática para automação de testes de API.

Cada pessoa usuária pode criar uma conta, autenticar-se e gerenciar somente as suas próprias notas.

## Tecnologias

- JavaScript
- Node.js
- Express
- JSON Web Token (JWT)
- Swagger / OpenAPI
- Banco de dados em memória

## Funcionalidades

- Cadastro de usuários;
- Login com geração de token JWT;
- Criação, listagem, consulta, edição e exclusão de notas;
- Exclusão de várias notas simultaneamente;
- Autorização para garantir que uma pessoa usuária acesse apenas as próprias notas;
- Documentação interativa dos endpoints com Swagger.

## Estrutura do projeto

```text
src/
├── controllers/   # Camada responsável pelas requisições e respostas HTTP
├── middlewares/   # Autenticação JWT e tratamento de erros
├── models/        # Estruturas de dados mantidas em memória
├── routes/        # Definição das rotas da API
├── services/      # Regras de negócio
├── app.js         # Configuração da aplicação Express
├── server.js      # Inicialização da API
└── swagger-server.js # Inicialização da interface Swagger
docs/
└── swagger.yaml   # Especificação OpenAPI
```

## Como executar

### Pré-requisitos

- Node.js 18 ou superior;
- npm.

### Instalação

```bash
npm install
```

### API

Inicie a API na porta `3000`:

```bash
npm start
```

A API estará disponível em `http://localhost:3000`.

### Swagger

Em outro terminal, inicie a documentação na porta `3001`:

```bash
npm run docs
```

Abra `http://localhost:3001/api-docs` para consultar e testar os endpoints. A interface Swagger direciona as requisições para a API em `http://localhost:3000`.

## Autenticação

Após efetuar login, copie o valor de `token` retornado e informe-o nas requisições protegidas pelo cabeçalho:

```http
Authorization: Bearer <seu-token-jwt>
```

No Swagger, clique em **Authorize** e informe o token para testar os endpoints de notas.

## Endpoints

| Método | Rota | Descrição | Autenticação |
| --- | --- | --- | --- |
| `POST` | `/usuarios` | Cadastra uma pessoa usuária | Não |
| `POST` | `/auth/login` | Autentica e retorna um JWT | Não |
| `GET` | `/notas` | Lista as notas da pessoa usuária | Sim |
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

## Observações

- Os dados são armazenados somente em memória. Ao reiniciar a API, usuários e notas são removidos.
- A chave JWT pode ser configurada com a variável de ambiente `JWT_SECRET`.
- O tempo de expiração do token pode ser configurado com `JWT_EXPIRES_IN` (padrão: `1h`).
