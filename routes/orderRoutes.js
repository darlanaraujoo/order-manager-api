const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const auth = require('../middleware/auth');
const jwt = require('jsonwebtoken');

router.post('/auth', (req, res) => {
    /* #swagger.tags = ['Auth'] */
    /* #swagger.description = 'Gera um token JWT para autenticação.' */
    const user = { id: 1, name: "Usuário Teste" };
    const token = jwt.sign(user, process.env.JWT_SECRET, { expiresIn: '1h' });
    res.json({ auth: true, token: token });
});

router.use(auth);

router.post('/', 
    /* #swagger.tags = ['Order'] */
    /* #swagger.security = [{ "apiKeyAuth": [] }] */
    /* #swagger.parameters['body'] = {
            in: 'body',
            description: 'Dados do novo pedido',
            schema: {
                $ref: '#/definitions/OrderInput'
            }
    } */
    orderController.createOrder
);

router.get('/list', 
    /* #swagger.tags = ['Order'] */
    /* #swagger.security = [{ "apiKeyAuth": [] }] */
    orderController.listOrders
);

router.get('/:id', 
    /* #swagger.tags = ['Order'] */
    /* #swagger.security = [{ "apiKeyAuth": [] }] */
    orderController.getOrder
);

router.put('/:id', 
    /* #swagger.tags = ['Order'] */
    /* #swagger.security = [{ "apiKeyAuth": [] }] */
    /* #swagger.parameters['body'] = {
            in: 'body',
            description: 'Dados atualizados do pedido',
            schema: {
                $ref: '#/definitions/OrderInput'
            }
    } */
    orderController.updateOrder
);

router.delete('/:id', 
    /* #swagger.tags = ['Order'] */
    /* #swagger.security = [{ "apiKeyAuth": [] }] */
    orderController.deleteOrder
);

module.exports = router;