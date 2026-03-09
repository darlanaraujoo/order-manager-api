require("dotenv").config();
const db = require("./db");
const express = require("express");
const orderRoutes = require("./routes/orderRoutes");
const swaggerUi = require('swagger-ui-express');
const swaggerFile = require('./swagger-output.json');

const port = process.env.PORT || 3000;

const app = express();

app.use(express.json());

db.initDb();

app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerFile));
app.use('/order', orderRoutes);

app.get("/", (req, res) => {
    res.json({
        message: "API de Gerenciamento de Pedidos"
    });
});

app.listen(port, () => {
    console.log(`Servidor rodando na porta ${port}`);
});