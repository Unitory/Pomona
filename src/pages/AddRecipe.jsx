import { Camera, FileText } from 'lucide-react';
import '../styles/AddRecipe.css';
import BottomNav from '../components/BottomNav';

function AddRecipe({ onNavigate }) {
  return (
    <div className="add-recipe-screen">
      <div className="add-recipe-content">
        <h2 className="add-recipe-title">Adicionar Receita</h2>
        <p className="add-recipe-subtitle">Escolha como você quer adicionar</p>

        <div className="add-options">
          <button className="add-option-card" onClick={() => onNavigate('addByPhoto')}>
            <div className="add-option-icon">
              <Camera size={48} strokeWidth={1.5} />
            </div>
            <h3 className="add-option-title">Por Foto</h3>
            <p className="add-option-description">
              Tire uma foto da receita e deixe a gente transcrever pra você
            </p>
          </button>

          <button className="add-option-card" onClick={() => onNavigate('addRecipeManual')}>
            <div className="add-option-icon">
              <FileText size={48} strokeWidth={1.5} />
            </div>
            <h3 className="add-option-title">Manualmente</h3>
            <p className="add-option-description">
              Preencha os detalhes da receita você mesmo
            </p>
          </button>
        </div>
      </div>

      <BottomNav currentTab="add" onNavigate={onNavigate} />
    </div>
  );
}

export default AddRecipe;
