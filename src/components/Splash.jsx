import simboloPomona from '../assets/simbolo-pomona.png';
import '../styles/Splash.css';

// Tela de abertura do app: fundo vermelho (terracota) sólido, com apenas
// o símbolo da marca centralizado. Exibida enquanto verificamos a sessão
// do usuário no Supabase, antes de decidir entre Login e Dashboard.
function Splash() {
  return (
    <div className="splash-screen">
      <img src={simboloPomona} alt="Pomona" className="splash-symbol" />
    </div>
  );
}

export default Splash;
