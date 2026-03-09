require("dotenv").config();
const { Pool } = require("pg");

const pool = new Pool({
    connectionString: process.env.CONNECTION_STRING
});

async function query(text, params) {
    return pool.query(text, params);
}

async function getClient() {
    return pool.connect();
}

async function initDb() {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        
        await client.query(`
            CREATE TABLE IF NOT EXISTS orders (
                order_id VARCHAR(50) PRIMARY KEY,
                value NUMERIC(15, 2),
                creation_date TIMESTAMP DEFAULT NOW()
            );
        `);
        
        await client.query(`
            CREATE TABLE IF NOT EXISTS items (
                id SERIAL PRIMARY KEY,
                order_id VARCHAR(50) REFERENCES orders(order_id),
                product_id INT,
                quantity INT,
                price NUMERIC(15, 2)
            );
        `);

        await client.query('COMMIT');
        console.log("Tabelas verificadas/criadas com sucesso.");
    } catch (e) {
        await client.query('ROLLBACK');
        console.error("Erro ao inicializar banco de dados:", e);
    } finally {
        client.release();
    }
}

module.exports = {
    query,
    getClient,
    initDb
};