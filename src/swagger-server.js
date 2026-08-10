const express = require('express');
const swaggerUi = require('swagger-ui-express');
const fs = require('node:fs');
const path = require('node:path');
const YAML = require('yaml');

const app = express();
const port = Number(process.env.SWAGGER_PORT || 3001);
const specificationPath = path.join(__dirname, '..', 'docs', 'swagger.yaml');
const specification = YAML.parse(fs.readFileSync(specificationPath, 'utf8'));

app.get('/openapi.yaml', (_request, response) => {
  response.type('application/yaml').sendFile(specificationPath);
});

app.use(
  '/api-docs',
  swaggerUi.serve,
  swaggerUi.setup(specification, { explorer: true })
);

app.listen(port, () => {
  console.log(`Swagger UI disponível em http://localhost:${port}/api-docs`);
});
