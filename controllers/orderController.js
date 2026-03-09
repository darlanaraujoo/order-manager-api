const db = require('../db');

const mapInputToOrder = (input) => {
    return {
        orderId: input.numeroPedido,
        value: input.valorTotal,
        creationDate: input.dataCriacao,
        items: input.items.map(item => ({
            productId: item.idItem,
            quantity: item.quantidadeItem,
            price: item.valorItem
        }))
    };
};

exports.createOrder = async (req, res) => {

    const { numeroPedido, valorTotal, items } = req.body;
    if (!numeroPedido || !valorTotal || !items || !Array.isArray(items)) {
        return res.status(400).json({ error: "Dados do pedido incompletos ou inválidos." });
    }

    const client = await db.getClient();
    try {
        await client.query('BEGIN');
        
        const data = mapInputToOrder(req.body);

        const existingOrder = await client.query('SELECT 1 FROM orders WHERE order_id = $1', [data.orderId]);
        if (existingOrder.rowCount > 0) {
            return res.status(409).json({ error: "Pedido já cadastrado no sistema." });
        }
        
        const finalCreationDate = data.creationDate || new Date();

        const insertOrderText = `
            INSERT INTO orders (order_id, value, creation_date)
            VALUES ($1, $2, $3)
            RETURNING *
        `;
        const orderRes = await client.query(insertOrderText, [data.orderId, data.value, finalCreationDate]);


        const insertItemText = `
            INSERT INTO items (order_id, product_id, quantity, price)
            VALUES ($1, $2, $3, $4)
        `;
        for (const item of data.items) {
            await client.query(insertItemText, [data.orderId, item.productId, item.quantity, item.price]);
        }

        await client.query('COMMIT');

        const finalResponse = {
            ...orderRes.rows[0],
            items: data.items
        };
        res.status(201).json(finalResponse);
        
    } catch (error) {
        if(client) await client.query('ROLLBACK');
        console.error("Erro ao criar pedido:", error);
        res.status(500).json({ error: "Erro ao criar pedido", details: error.message });
    } finally {
        if(client) client.release();
    }
};

exports.getOrder = async (req, res) => {
    const { id } = req.params;
    try {
        const queryText = `
            SELECT 
                o.order_id as "orderId", 
                o.value, 
                o.creation_date as "creationDate",
                COALESCE(
                    json_agg(
                        json_build_object(
                            'productId', i.product_id,
                            'quantity', i.quantity,
                            'price', i.price
                        )
                    ) FILTER (WHERE i.product_id IS NOT NULL), '[]'
                ) as items
            FROM orders o
            LEFT JOIN items i ON o.order_id = i.order_id
            WHERE o.order_id = $1
            GROUP BY o.order_id;
        `;

        const { rows } = await db.query(queryText, [id]);
        if (rows.length === 0) {
            return res.status(404).json({ error: "Pedido não encontrado" });
        }

        const order = rows[0];
        const result = {
            ...order,
            value: parseFloat(order.value)
        };
        res.status(200).json(result);
        
    } catch (error) {
        console.error("Erro ao buscar pedido:", error);
        res.status(500).json({ error: "Erro interno do servidor" });
    }
};

exports.listOrders = async (req, res) => {
    try {
        const queryText = `
            SELECT 
                o.order_id as "orderId", 
                o.value, 
                o.creation_date as "creationDate",
                COALESCE(
                    json_agg(
                        json_build_object(
                            'productId', i.product_id,
                            'quantity', i.quantity,
                            'price', i.price
                        )
                    ) FILTER (WHERE i.product_id IS NOT NULL), '[]'
                ) as items
            FROM orders o
            LEFT JOIN items i ON o.order_id = i.order_id
            GROUP BY o.order_id;
        `;

        const { rows } = await db.query(queryText);
        const formattedOrders = rows.map(order => ({
            ...order,
            value: parseFloat(order.value)
        }));
        res.status(200).json(formattedOrders);
        
    } catch (error) {
        console.error("Erro ao listar pedidos:", error);
        res.status(500).json({ error: "Erro interno do servidor" });
    }
};

exports.updateOrder = async (req, res) => {
    const { id } = req.params;
    const { valorTotal, items } = req.body;
    
    if (!valorTotal || !items) {
        return res.status(400).json({ error: "Campos obrigatórios ausentes para atualização." });
    }
    
    const client = await db.getClient();
    try {
        const check = await client.query('SELECT 1 FROM orders WHERE order_id = $1', [id]);
        if (check.rowCount === 0) {
            client.release();
            return res.status(404).json({ error: "Pedido não encontrado" });
        }
        
        const data = mapInputToOrder(req.body);
        
        await client.query('BEGIN');
        
        await client.query('UPDATE orders SET value = $1, WHERE order_id = $2', [data.value, id]);
        
        await client.query('DELETE FROM items WHERE order_id = $1', [id]);

        const insertItemText = `
            INSERT INTO items (order_id, product_id, quantity, price)
            VALUES ($1, $2, $3, $4)
        `;
        for (const item of data.items) {
            await client.query(insertItemText, [id, item.productId, item.quantity, item.price]);
        }

        await client.query('COMMIT');
        
        res.status(200).json({ message: "Pedido atualizado com sucesso" });

    } catch (error) {
        if(client) await client.query('ROLLBACK');
        console.error("Erro ao atualizar pedido:", error);
        res.status(500).json({ error: "Erro ao atualizar pedido" });
    } finally {
        if(client) client.release();
    }
};

exports.deleteOrder = async (req, res) => {
    const { id } = req.params;
    const client = await db.getClient();

    try {
        const check = await client.query('SELECT 1 FROM orders WHERE order_id = $1', [id]);
        if (check.rowCount === 0) {
            return res.status(404).json({ error: "Pedido não encontrado" });
        }
        
        await client.query('BEGIN');
        
        await client.query('DELETE FROM items WHERE order_id = $1', [id]);
        
        await client.query('DELETE FROM orders WHERE order_id = $1', [id]);
        
        await client.query('COMMIT');
        
        res.status(200).json({ message: "Pedido deletado com sucesso" });

    } catch (error) {
        if(client) await client.query('ROLLBACK');
        console.error("Erro ao deletar pedido:", error);
        res.status(500).json({ error: "Erro ao deletar pedido" });
    } finally {
        client.release();
    }
};