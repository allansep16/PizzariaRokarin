-- Execute este script inteiro no MySQL Workbench antes de rodar o backend

CREATE DATABASE IF NOT EXISTS pizzaria_rokarin;
USE pizzaria_rokarin;

CREATE TABLE IF NOT EXISTS produtos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(150) NOT NULL,
  descricao TEXT,
  categoria VARCHAR(50) NOT NULL,      -- 'salgada', 'doce', 'bebida'
  preco DECIMAL(10,2) NOT NULL,
  imagem_url VARCHAR(255),
  disponivel BOOLEAN DEFAULT TRUE,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS pedidos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cliente_nome VARCHAR(150) NOT NULL,
  cliente_telefone VARCHAR(20) NOT NULL,
  endereco VARCHAR(255) NOT NULL,
  forma_pagamento VARCHAR(30) NOT NULL,   -- 'dinheiro', 'cartao', 'pix'
  status VARCHAR(30) NOT NULL DEFAULT 'pendente', -- pendente, preparando, saiu_entrega, entregue, cancelado
  valor_total DECIMAL(10,2) NOT NULL,
  observacoes TEXT,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS pedido_itens (
  id INT AUTO_INCREMENT PRIMARY KEY,
  pedido_id INT NOT NULL,
  produto_id INT NOT NULL,
  produto_nome VARCHAR(150) NOT NULL,
  quantidade INT NOT NULL,
  preco_unitario DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE CASCADE,
  FOREIGN KEY (produto_id) REFERENCES produtos(id)
);

-- Cardápio de exemplo
INSERT INTO produtos (nome, descricao, categoria, preco, imagem_url) VALUES
('Margherita', 'Molho de tomate, mussarela, manjericão fresco', 'salgada', 42.90, ''),
('Calabresa', 'Molho de tomate, mussarela, calabresa fatiada, cebola', 'salgada', 39.90, ''),
('Quatro Queijos', 'Mussarela, provolone, parmesão e gorgonzola', 'salgada', 47.90, ''),
('Portuguesa', 'Presunto, ovos, cebola, azeitona, ervilha, mussarela', 'salgada', 45.90, ''),
('Chocolate com Morango', 'Chocolate ao leite e morangos frescos', 'doce', 38.90, ''),
('Refrigerante Lata', 'Coca-Cola, Guaraná ou Fanta 350ml', 'bebida', 6.00, ''),
('Água Mineral', 'Água mineral sem gás 500ml', 'bebida', 4.00, '');
