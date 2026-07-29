import { Link } from 'react-router-dom';
import { useCarrinho } from '../context/CarrinhoContext.jsx';

function Header() {
  const { itens } = useCarrinho();
  const totalItens = itens.reduce((soma, i) => soma + i.quantidade, 0);

  return (
    <header className="header">
      <Link to="/" className="logo">🍕 Pizzaria Rokarin</Link>
      <nav>
        <Link to="/">Cardápio</Link>
        <Link to="/carrinho">Carrinho {totalItens > 0 && <span className="badge">{totalItens}</span>}</Link>
        <Link to="/admin">Painel Admin</Link>
      </nav>
    </header>
  );
}

export default Header;
