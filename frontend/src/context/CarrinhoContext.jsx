import { createContext, useContext, useState, useEffect } from 'react';

const CarrinhoContext = createContext();

export function CarrinhoProvider({ children }) {
  const [itens, setItens] = useState(() => {
    const salvo = localStorage.getItem('carrinho_rokarin');
    return salvo ? JSON.parse(salvo) : [];
  });

  useEffect(() => {
    localStorage.setItem('carrinho_rokarin', JSON.stringify(itens));
  }, [itens]);

  const adicionar = (produto) => {
    setItens((atual) => {
      const existente = atual.find((i) => i.produto_id === produto.id);
      if (existente) {
        return atual.map((i) =>
          i.produto_id === produto.id ? { ...i, quantidade: i.quantidade + 1 } : i
        );
      }
      return [
        ...atual,
        {
          produto_id: produto.id,
          produto_nome: produto.nome,
          preco_unitario: Number(produto.preco),
          quantidade: 1
        }
      ];
    });
  };

  const remover = (produto_id) => {
    setItens((atual) => atual.filter((i) => i.produto_id !== produto_id));
  };

  const alterarQuantidade = (produto_id, quantidade) => {
    if (quantidade <= 0) return remover(produto_id);
    setItens((atual) =>
      atual.map((i) => (i.produto_id === produto_id ? { ...i, quantidade } : i))
    );
  };

  const limparCarrinho = () => setItens([]);

  const total = itens.reduce((soma, i) => soma + i.quantidade * i.preco_unitario, 0);

  return (
    <CarrinhoContext.Provider
      value={{ itens, adicionar, remover, alterarQuantidade, limparCarrinho, total }}
    >
      {children}
    </CarrinhoContext.Provider>
  );
}

export function useCarrinho() {
  return useContext(CarrinhoContext);
}
