import { useState, useEffect } from 'react';
import axios from 'axios';

const API_PEDIDOS = 'http://localhost:5001/api/pedidos';
const statusLabels = {
  pendente: 'Pendente',
  preparando: 'Preparando',
  saiu_entrega: 'Saiu para entrega',
  entregue: 'Entregue',
  cancelado: 'Cancelado'
};

function Admin() {
  const [pedidos, setPedidos] = useState([]);
  const [metricas, setMetricas] = useState(null);
  const [carregando, setCarregando] = useState(true);

  const carregarDados = async () => {
    try {
      const [resPedidos, resMetricas] = await Promise.all([
        axios.get(API_PEDIDOS),
        axios.get(`${API_PEDIDOS}/metricas`)
      ]);
      setPedidos(resPedidos.data);
      setMetricas(resMetricas.data);
    } catch (err) {
      console.error('Erro ao carregar painel:', err.message);
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregarDados();
  }, []);

  const atualizarStatus = async (id, status) => {
    try {
      await axios.put(`${API_PEDIDOS}/${id}/status`, { status });
      carregarDados();
    } catch (err) {
      alert('Erro ao atualizar status: ' + err.message);
    }
  };

  if (carregando) return <p className="mensagem">Carregando painel...</p>;

  return (
    <div className="admin">
      <h2>Painel Administrativo</h2>

      {metricas && (
        <div className="metricas">
          <div className="card-metrica">
            <span>Total de pedidos</span>
            <strong>{metricas.total_pedidos}</strong>
          </div>
          <div className="card-metrica">
            <span>Faturamento</span>
            <strong>R$ {Number(metricas.faturamento).toFixed(2)}</strong>
          </div>
          <div className="card-metrica">
            <span>Pendentes</span>
            <strong>{metricas.pendentes}</strong>
          </div>
        </div>
      )}

      <h3>Pedidos</h3>
      <table className="tabela-pedidos">
        <thead>
          <tr>
            <th>#</th>
            <th>Cliente</th>
            <th>Itens</th>
            <th>Total</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {pedidos.map((pedido) => (
            <tr key={pedido.id}>
              <td>{pedido.id}</td>
              <td>{pedido.cliente_nome}<br /><small>{pedido.cliente_telefone}</small></td>
              <td>{pedido.itens.map((i) => `${i.quantidade}x ${i.produto_nome}`).join(', ')}</td>
              <td>R$ {Number(pedido.valor_total).toFixed(2)}</td>
              <td>
                <select value={pedido.status} onChange={(e) => atualizarStatus(pedido.id, e.target.value)}>
                  {Object.keys(statusLabels).map((s) => (
                    <option key={s} value={s}>{statusLabels[s]}</option>
                  ))}
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Admin;
