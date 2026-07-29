const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// GET /api/produtos - lista cardápio (público)
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM produtos ORDER BY categoria, nome');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ erro: 'Erro ao buscar cardápio', detalhes: error.message });
  }
});

// POST /api/produtos - cria item no cardápio (admin)
router.post('/', async (req, res) => {
  const { nome, descricao, categoria, preco, imagem_url, disponivel } = req.body;
  if (!nome || !categoria || preco === undefined) {
    return res.status(400).json({ erro: 'Nome, categoria e preço são obrigatórios' });
  }
  try {
    const [result] = await pool.query(
      'INSERT INTO produtos (nome, descricao, categoria, preco, imagem_url, disponivel) VALUES (?, ?, ?, ?, ?, ?)',
      [nome, descricao || '', categoria, preco, imagem_url || '', disponivel !== false]
    );
    const [novo] = await pool.query('SELECT * FROM produtos WHERE id = ?', [result.insertId]);
    res.status(201).json(novo[0]);
  } catch (error) {
    res.status(500).json({ erro: 'Erro ao criar produto', detalhes: error.message });
  }
});

// PUT /api/produtos/:id - atualiza item (admin)
router.put('/:id', async (req, res) => {
  const { nome, descricao, categoria, preco, imagem_url, disponivel } = req.body;
  try {
    const [existe] = await pool.query('SELECT * FROM produtos WHERE id = ?', [req.params.id]);
    if (existe.length === 0) return res.status(404).json({ erro: 'Produto não encontrado' });

    await pool.query(
      'UPDATE produtos SET nome=?, descricao=?, categoria=?, preco=?, imagem_url=?, disponivel=? WHERE id=?',
      [nome, descricao, categoria, preco, imagem_url, disponivel, req.params.id]
    );
    const [atualizado] = await pool.query('SELECT * FROM produtos WHERE id = ?', [req.params.id]);
    res.json(atualizado[0]);
  } catch (error) {
    res.status(500).json({ erro: 'Erro ao atualizar produto', detalhes: error.message });
  }
});

// DELETE /api/produtos/:id - remove item (admin)
router.delete('/:id', async (req, res) => {
  try {
    const [existe] = await pool.query('SELECT * FROM produtos WHERE id = ?', [req.params.id]);
    if (existe.length === 0) return res.status(404).json({ erro: 'Produto não encontrado' });

    await pool.query('DELETE FROM produtos WHERE id = ?', [req.params.id]);
    res.json({ mensagem: 'Produto removido com sucesso' });
  } catch (error) {
    res.status(500).json({ erro: 'Erro ao remover produto', detalhes: error.message });
  }
});

module.exports = router;
