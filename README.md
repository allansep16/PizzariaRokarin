# Pizzaria Rokarin — Sistema de Pedidos Online

![Tela do projeto](screenshot.png)

Projeto de extensão universitária: sistema completo desenvolvido para ajudar uma
pizzaria de bairro sem verba para desenvolver um site próprio.

**Funcionalidades:** cardápio digital por categoria, carrinho de compras persistente
(localStorage), checkout com dados de entrega, e painel administrativo com controle
de status de pedidos e métricas de faturamento em tempo real.

**Stack:** React + Vite + React Router (frontend) | Node.js + Express + MySQL com
transações ACID (backend).

---

## Pré-requisitos
- Node.js 18+ (verifique com `node -v` no cmd)
- MySQL rodando (Workbench ou XAMPP)

## Passo 1 — Banco de dados
Abra `backend/database.sql` no MySQL Workbench e execute o script inteiro.

## Passo 2 — Backend
1. Abra o cmd dentro da pasta `backend`
2. Copie `.env.example` para `.env` e ajuste usuário/senha do MySQL
3. Rode: `npm install`
4. Rode: `npm start`
5. Deve aparecer: `✅ Conectado ao MySQL` e `🍕 Servidor rodando em http://localhost:5001`

## Passo 3 — Frontend
1. Abra um segundo cmd dentro da pasta `frontend`
2. Rode: `npm install`
3. Rode: `npm run dev`
4. Acesse o link mostrado (geralmente http://localhost:3000)

## Rotas do sistema
- `/` — cardápio (cliente escolhe e adiciona ao carrinho)
- `/carrinho` — revisão do pedido e checkout
- `/admin` — painel administrativo (métricas + status dos pedidos)

## Erros comuns
Mesma tabela de solução do Sistema de Estoque: confira se o Node está instalado,
se rodou `npm install` antes do `npm start`/`npm run dev`, e se o MySQL está ativo
com as credenciais certas no `.env`.
