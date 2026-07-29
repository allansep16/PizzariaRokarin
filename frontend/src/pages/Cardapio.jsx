import { useState, useEffect } from 'react';
import axios from 'axios';
import { useCarrinho } from '../context/CarrinhoContext.jsx';

const API_URL = 'http://localhost:5001/api/produtos';
const categorias = { salgada: '🍕 Pizzas Salgadas', doce: '🍫 Pizzas Doces', bebida: '🥤 Bebidas' };

function Cardapio() {
  const [produtos, setProdutos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState(null);
  const { adicionar } = useCarrinho();

  useEffect(() => {
    axios
      .get(API_URL)
      .then((res) => setProdutos(res.data.filter((p) => p.disponivel)))
      .catch(() => setErro('Não foi possível carregar o cardápio. Verifique se o backend está rodando.'))
      .finally(() => setCarregando(false));
  }, []);

  if (carregando) return <p className="mensagem">Carregando cardápio...</p>;
  if (erro) return <p className="mensagem erro">{erro}</p>;

  return (
    <div className="cardapio">
      {Object.keys(categorias).map((cat) => {
        const itensCategoria = produtos.filter((p) => p.categoria === cat);
        if (itensCategoria.length === 0) return null;

        return (
          <section key={cat}>
            <h2>{categorias[cat]}</h2>
            <div className="grid-produtos">
              {itensCategoria.map((produto) => (
                <div className="card-produto" key={produto.id}>
                  <h3>{produto.nome}</h3>
                  <p className="descricao">{produto.descricao}</p>
                  <div className="rodape-produto">
                    <span className="preco">R$ {Number(produto.preco).toFixed(2)}</span>
                    <button onClick={() => adicionar(produto)}>Adicionar</button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

export default Cardapio;
