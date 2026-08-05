import { useState, useEffect } from 'react';
import { ChevronLeft, Clock, Users, Heart, ChefHat, Edit2, Trash2, MoreVertical, ChevronDown, ChevronUp, Share2, Check } from 'lucide-react';
import { useRecipes } from '../hooks/useRecipes';
import { convertIngredient } from '../utils/unitConverter';
import { createShareLink } from '../hooks/useSharing';
import '../styles/RecipeDetail.css';

function RecipeDetail({ recipe, onNavigate }) {
  const { toggleFavorite, deleteRecipe, incrementAccessCount } = useRecipes();
  const [servings, setServings] = useState(1);
  const [customServings, setCustomServings] = useState('');
  const [useGrams, setUseGrams] = useState(false);
  const [activeTab, setActiveTab] = useState('ingredients');
  const [showMenu, setShowMenu] = useState(false);
  const [showQuantityAccordion, setShowQuantityAccordion] = useState(false);
  const [showUnitAccordion, setShowUnitAccordion] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);

  useEffect(() => {
    if (recipe?.id) {
      incrementAccessCount(recipe.id);
    }
  }, [recipe?.id]);

  if (!recipe) {
    return (
      <div className="recipe-detail-screen">
        <div className="recipe-detail-header">
          <button className="icon-button" onClick={() => onNavigate('recipeList')}>
            <ChevronLeft size={24} />
          </button>
        </div>
        <div style={{ padding: '40px', textAlign: 'center' }}>
          <p>Receita não encontrada</p>
        </div>
      </div>
    );
  }

  const multiplier = customServings ? parseFloat(customServings) || 1 : servings;

  const getIngredientDisplay = (ingredient) => {
    // Primeiro ajusta a quantidade baseado no multiplicador
    const adjustedIngredient = {
      ...ingredient,
      quantidade: ingredient.quantidade * multiplier
    };

    // Depois aplica a conversão de unidades se necessário
    const converted = convertIngredient(adjustedIngredient, useGrams);

    const qty = converted.quantidade;
    const formattedQty = qty % 1 === 0 ? qty.toFixed(0) : qty.toFixed(1);

    return `${formattedQty} ${converted.unidade}`;
  };

  const handleToggleFavorite = async () => {
    // Feedback visual imediato
    const button = document.querySelector('.favorite-button');
    if (button) {
      button.classList.add('favoriting');
      setTimeout(() => button.classList.remove('favoriting'), 300);
    }

    await toggleFavorite(recipe.id, recipe.favorita);
  };

  const handleDelete = async () => {
    if (window.confirm('Tem certeza que deseja excluir esta receita?')) {
      await deleteRecipe(recipe.id);
      onNavigate('recipeList');
    }
  };

  const handleShare = async () => {
    setSharing(true);
    try {
      const url = await createShareLink(recipe.id);

      if (navigator.share) {
        try {
          await navigator.share({
            title: recipe.titulo,
            text: `Olha essa receita: ${recipe.titulo}`,
            url,
          });
          return;
        } catch {
          // Usuário cancelou o share nativo — cai pro fallback de copiar.
        }
      }

      await navigator.clipboard.writeText(url);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2000);
    } catch (err) {
      alert(`Erro ao gerar link de compartilhamento: ${err.message}`);
    } finally {
      setSharing(false);
    }
  };

  return (
    <div className="recipe-detail-screen">
      <div className="recipe-detail-header">
        <button className="icon-button" onClick={() => onNavigate('recipeList')}>
          <ChevronLeft size={24} />
        </button>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="icon-button" onClick={handleShare} disabled={sharing} title="Compartilhar receita">
            {shareCopied ? <Check size={22} color="#2E7D32" /> : <Share2 size={22} />}
          </button>
          <button className="icon-button favorite-button" onClick={handleToggleFavorite}>
            <Heart
              size={24}
              fill={recipe.favorita ? '#DC2626' : 'none'}
              stroke={recipe.favorita ? '#DC2626' : '#3A2A22'}
              className="heart-icon"
            />
          </button>
          <div style={{ position: 'relative' }}>
            <button className="icon-button" onClick={() => setShowMenu(!showMenu)}>
              <MoreVertical size={24} />
            </button>
            {showMenu && (
              <div className="recipe-menu">
                <button className="recipe-menu-item" onClick={() => {
                  setShowMenu(false);
                  onNavigate('editRecipe', recipe);
                }}>
                  <Edit2 size={18} />
                  Editar
                </button>
                <button
                  className="recipe-menu-item danger"
                  onClick={() => {
                    setShowMenu(false);
                    handleDelete();
                  }}
                >
                  <Trash2 size={18} />
                  Excluir
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="recipe-detail-content">
        <img
          src={recipe.foto_url || 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=400&h=300&fit=crop'}
          alt={recipe.titulo}
          className="recipe-detail-image"
        />

        <div className="recipe-detail-info">
          <h1 className="recipe-detail-title">{recipe.titulo}</h1>

          <div className="recipe-meta">
            <div className="recipe-meta-item">
              <Clock size={18} />
              <span>{recipe.tempo_minutos} min</span>
            </div>
            <div className="recipe-meta-item">
              <Users size={18} />
              <span>{recipe.rendimento_base} {recipe.rendimento_unidade || 'porções'}</span>
            </div>
          </div>

          {/* Ajustar Quantidade - Sanfona */}
          <div className="recipe-controls">
            <button
              className="accordion-header"
              onClick={() => setShowQuantityAccordion(!showQuantityAccordion)}
            >
              <span className="accordion-title">Ajustar quantidade</span>
              {showQuantityAccordion ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
            </button>

            {showQuantityAccordion && (
              <div className="accordion-content">
                <div className="servings-buttons">
                  <button
                    className={`servings-button ${servings === 0.5 && !customServings ? 'active' : ''}`}
                    onClick={() => { setServings(0.5); setCustomServings(''); }}
                  >
                    ½x
                  </button>
                  <button
                    className={`servings-button ${servings === 1 && !customServings ? 'active' : ''}`}
                    onClick={() => { setServings(1); setCustomServings(''); }}
                  >
                    1x
                  </button>
                  <button
                    className={`servings-button ${servings === 2 && !customServings ? 'active' : ''}`}
                    onClick={() => { setServings(2); setCustomServings(''); }}
                  >
                    2x
                  </button>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    placeholder="Outro valor"
                    className="servings-input"
                    value={customServings}
                    onChange={(e) => setCustomServings(e.target.value)}
                    title="Digite um multiplicador personalizado (ex: 1.5, 3, 4)"
                  />
                </div>
              </div>
            )}

            {/* Converter Unidades - Sanfona */}
            <button
              className="accordion-header"
              onClick={() => setShowUnitAccordion(!showUnitAccordion)}
            >
              <span className="accordion-title">Converter unidades</span>
              {showUnitAccordion ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
            </button>

            {showUnitAccordion && (
              <div className="accordion-content">
                <div className="unit-converter">
                  <button
                    className={`unit-button ${!useGrams ? 'active' : ''}`}
                    onClick={() => setUseGrams(false)}
                  >
                    Xícaras e Colheres
                  </button>
                  <button
                    className={`unit-button ${useGrams ? 'active' : ''}`}
                    onClick={() => setUseGrams(true)}
                  >
                    Gramas e ML
                  </button>
                </div>
                <p className="unit-hint">
                  {useGrams
                    ? '📊 Mostrando em gramas/ml para maior precisão'
                    : '🥄 Mostrando em xícaras/colheres (medidas caseiras)'}
                </p>
              </div>
            )}
          </div>

          <div className="recipe-tabs">
            <button
              className={`recipe-tab ${activeTab === 'ingredients' ? 'active' : ''}`}
              onClick={() => setActiveTab('ingredients')}
            >
              Ingredientes
            </button>
            <button
              className={`recipe-tab ${activeTab === 'steps' ? 'active' : ''}`}
              onClick={() => setActiveTab('steps')}
            >
              Modo de preparo
            </button>
          </div>

          {activeTab === 'ingredients' && (
            <div className="ingredients-list">
              {recipe.ingredientes?.map((ingredient, index) => (
                <div key={index} className="ingredient-item">
                  <div className="ingredient-bullet" />
                  <span className="ingredient-quantity">{getIngredientDisplay(ingredient)}</span>
                  <span className="ingredient-name">{ingredient.nome}</span>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'steps' && (
            <div className="steps-list">
              {recipe.passos?.map((step, index) => (
                <div key={index} className="step-item">
                  <div className="step-number">{index + 1}</div>
                  <div className="step-content">
                    <p className="step-text">{step.texto}</p>
                    {step.tempo_minutos && (
                      <div className="step-time">
                        <Clock size={14} />
                        <span>{step.tempo_minutos} min</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {recipe.observacoes && (
            <div className="recipe-notes">
              <p className="notes-title">💡 Dica</p>
              <p className="notes-text">{recipe.observacoes}</p>
            </div>
          )}

          <button
            className="cooking-mode-button"
            onClick={() => onNavigate('cookingMode', recipe)}
          >
            <ChefHat size={20} />
            Modo Cozinhar
          </button>
        </div>
      </div>
    </div>
  );
}

export default RecipeDetail;
