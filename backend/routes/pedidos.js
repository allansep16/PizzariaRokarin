const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// GET /api/pedidos - lista todos os pedidos (painel admin)
router.get('/', async (req, res) => {
  try {
    const [pedidos] = await pool.query('SELECT * FROM pedidos ORDER BY criado_em DESC');
    const [itens] = await pool.query('SELECT * FROM pedido_itens');

    const pedidosComItens = pedidos.map((pedido) => ({
      ...pedido,
      itens: itens.filter((item) => item.pedido_id === pedido.id)
    }));

    res.json(pedidosComItens);
  } catch (error) {
    res.status(500).json({ erro: 'Erro ao buscar pedidos', detalhes: error.message });
  }
});

// GET /api/pedidos/metricas - dados pro dashboard admin
router.get('/metricas', async (req, res) => {
  try {
    const [[{ total_pedidos }]] = await pool.query('SELECT COUNT(*) AS total_pedidos FROM pedidos');
    const [[{ faturamento }]] = await pool.query(
      "SELECT COALESCE(SUM(valor_total),0) AS faturamento FROM pedidos WHERE status != 'cancelado'"
    );
    const [[{ pendentes }]] = await pool.query(
      "SELECT COUNT(*) AS pendentes FROM pedidos WHERE status = 'pendente'"
    );
    const [maisVendidos] = await pool.query(`
      SELECT produto_nome, SUM(quantidade) AS total_vendido
      FROM pedido_itens GROUP BY produto_nome ORDER BY total_vendido DESC LIMIT 5
    `);

    res.json({ total_pedidos, faturamento, pendentes, mais_vendidos: maisVendidos });
  } catch (error) {
    res.status(500).json({ erro: 'Erro ao buscar métricas', detalhes: error.message });
  }
});

// POST /api/pedidos - cria um novo pedido (checkout do cliente)
// Usa transação: ou salva pedido + todos os itens, ou desfaz tudo em caso de erro.
router.post('/', async (req, res) => {
  const { cliente_nome, cliente_telefone, endereco, forma_pagamento, observacoes, itens } = req.body;

  if (!cliente_nome || !cliente_telefone || !endereco || !forma_pagamento || !itens?.length) {
    return res.status(400).json({ erro: 'Dados do pedido incompletos' });
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const valor_total = itens.reduce((soma, item) => soma + item.quantidade * item.preco_unitario, 0);

    const [resultPedido] = await connection.query(
      `INSERT INTO pedidos (cliente_nome, cliente_telefone, endereco, forma_pagamento, valor_total, observacoes)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [cliente_nome, cliente_telefone, endereco, forma_pagamento, valor_total, observacoes || '']
    );
    const pedidoId = resultPedido.insertId;

    for (const item of itens) {
      await connection.query(
        `INSERT INTO pedido_itens (pedido_id, produto_id, produto_nome, quantidade, preco_unitario)
         VALUES (?, ?, ?, ?, ?)`,
        [pedidoId, item.produto_id, item.produto_nome, item.quantidade, item.preco_unitario]
      );
    }

    await connection.commit();

    const [pedidoCriado] = await pool.query('SELECT * FROM pedidos WHERE id = ?', [pedidoId]);
    res.status(201).json({ ...pedidoCriado[0], itens });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ erro: 'Erro ao criar pedido', detalhes: error.message });
  } finally {
    connection.release();
  }
});

// PUT /api/pedidos/:id/status - atualiza status do pedido (painel admin)
router.put('/:id/status', async (req, res) => {
  const { status } = req.body;
  const statusValidos = ['pendente', 'preparando', 'saiu_entrega', 'entregue', 'cancelado'];

  if (!statusValidos.includes(status)) {
    return res.status(400).json({ erro: 'Status inválido' });
  }

  try {
    const [existe] = await pool.query('SELECT * FROM pedidos WHERE id = ?', [req.params.id]);
    if (existe.length === 0) return res.status(404).json({ erro: 'Pedido não encontrado' });

    await pool.query('UPDATE pedidos SET status = ? WHERE id = ?', [status, req.params.id]);
    const [atualizado] = await pool.query('SELECT * FROM pedidos WHERE id = ?', [req.params.id]);
    res.json(atualizado[0]);
  } catch (error) {
    res.status(500).json({ erro: 'Erro ao atualizar status', detalhes: error.message });
  }
});

module.exports = router;
