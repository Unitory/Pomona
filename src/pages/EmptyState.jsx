import { BookOpen } from 'lucide-react';
import '../styles/EmptyState.css';

function EmptyState({ onNavigate }) {
  return (
    <div className="empty-state-screen">
      <div className="empty-state-content">
        <div className="empty-icon">
          <BookOpen size={64} strokeWidth={1.5} />
        </div>
        <h2 className="empty-title">Nenhuma receita ainda</h2>
        <p className="empty-description">
          Comece adicionando sua primeira receita e construa sua coleção pessoal!
        </p>
        <button className="empty-action-button" onClick={() => onNavigate('addRecipe')}>
          Adicionar Primeira Receita
        </button>
        <button className="empty-secondary-button" onClick={() => onNavigate('dashboard')}>
          Voltar ao Início
        </button>
      </div>
    </div>
  );
}

export default EmptyState;
