import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useCarrinho } from '../context/CarrinhoContext.jsx';

const API_URL = 'http://localhost:5001/api/pedidos';

function Carrinho() {
  const { itens, remover, alterarQuantidade, total, limparCarrinho } = useCarrinho();
  const [form, setForm] = useState({
    cliente_nome: '',
    cliente_telefone: '',
    endereco: '',
    forma_pagamento: 'pix',
    observacoes: ''
  });
  const [enviando, setEnviando] = useState(false);
  const [pedidoConfirmado, setPedidoConfirmado] = useState(null);
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const finalizarPedido = async (e) => {
    e.preventDefault();
    if (itens.length === 0) return;
    if (!form.cliente_nome || !form.cliente_telefone || !form.endereco) {
      alert('Preencha nome, telefone e endereço para finalizar o pedido.');
      return;
    }

    setEnviando(true);
    try {
      const resposta = await axios.post(API_URL, { ...form, itens });
      setPedidoConfirmado(resposta.data);
      limparCarrinho();
    } catch (err) {
      alert('Erro ao enviar pedido: ' + err.message);
    } finally {
      setEnviando(false);
    }
  };

  if (pedidoConfirmado) {
    return (
      <div className="confirmacao">
        <h2>✅ Pedido #{pedidoConfirmado.id} confirmado!</h2>
        <p>Obrigado, {pedidoConfirmado.cliente_nome}! Seu pedido está pendente e logo entrará em preparo.</p>
        <p>Total: <strong>R$ {Number(pedidoConfirmado.valor_total).toFixed(2)}</strong></p>
        <button onClick={() => navigate('/')}>Voltar ao cardápio</button>
      </div>
    );
  }

  if (itens.length === 0) {
    return <p className="mensagem">Seu carrinho está vazio. Volte ao cardápio para adicionar itens.</p>;
  }

  return (
    <div className="carrinho-page">
      <section className="lista-carrinho">
        <h2>Seu carrinho</h2>
        {itens.map((item) => (
          <div className="item-carrinho" key={item.produto_id}>
            <span>{item.produto_nome}</span>
            <div className="controle-quantidade">
              <button onClick={() => alterarQuantidade(item.produto_id, item.quantidade - 1)}>-</button>
              <span>{item.quantidade}</span>
              <button onClick={() => alterarQuantidade(item.produto_id, item.quantidade + 1)}>+</button>
            </div>
            <span>R$ {(item.quantidade * item.preco_unitario).toFixed(2)}</span>
            <button className="btn-remover" onClick={() => remover(item.produto_id)}>Remover</button>
          </div>
        ))}
        <div className="total-carrinho">Total: <strong>R$ {total.toFixed(2)}</strong></div>
      </section>

      <form className="form-checkout" onSubmit={finalizarPedido}>
        <h2>Finalizar pedido</h2>
        <input name="cliente_nome" placeholder="Seu nome" value={form.cliente_nome} onChange={handleChange} />
        <input name="cliente_telefone" placeholder="Telefone" value={form.cliente_telefone} onChange={handleChange} />
        <input name="endereco" placeholder="Endereço de entrega" value={form.endereco} onChange={handleChange} />
        <select name="forma_pagamento" value={form.forma_pagamento} onChange={handleChange}>
          <option value="pix">Pix</option>
          <option value="cartao">Cartão</option>
          <option value="dinheiro">Dinheiro</option>
        </select>
        <textarea
          name="observacoes"
          placeholder="Observações (opcional)"
          value={form.observacoes}
          onChange={handleChange}
        />
        <button type="submit" disabled={enviando}>
          {enviando ? 'Enviando...' : `Confirmar pedido — R$ ${total.toFixed(2)}`}
        </button>
      </form>
    </div>
  );
}

export default Carrinho;
