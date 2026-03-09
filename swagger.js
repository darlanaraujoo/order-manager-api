const swaggerAutogen = require('swagger-autogen')();

const doc = {
    info: {
        title: 'Order Manager API',
        description: 'API para gerenciamento de pedidos e itens',
    },
    host: 'localhost:3000',
    schemes: ['http'],
    securityDefinitions: {
        apiKeyAuth: {
            type: 'apiKey',
            in: 'header',
            name: 'Authorization',
            description: 'Insira o token JWT com o prefixo Bearer. Exemplo: "Bearer {token}"'
        }
    },
    definitions: {
        OrderInput: {
            numeroPedido: "v10089015vdb-01",
            valorTotal: 10000,
            dataCriacao: "2023-07-19T12:24:11.529Z",
            items: [
                {
                    idItem: "2434",
                    quantidadeItem: 1,
                    valorItem: 1000
                }
            ]
        }
    }
};

const outputFile = './swagger-output.json';
const endpointsFiles = ['./index.js'];

swaggerAutogen(outputFile, endpointsFiles, doc);