import { useState, useMemo } from 'react';
import { Search, X, Heart, ChevronLeft } from 'lucide-react';
import { useRecipes } from '../hooks/useRecipes';
import { useCategories, useOccasions } from '../hooks/useCategories';
import '../styles/RecipeList.css';
import BottomNav from '../components/BottomNav';

function RecipeList({ onNavigate }) {
  const { recipes, loading, toggleFavorite } = useRecipes();
  const { categories } = useCategories();
  const { occasions } = useOccasions();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todos');
  const [selectedOccasion, setSelectedOccasion] = useState('Todas');

  const filteredRecipes = useMemo(() => {
    return recipes.filter(recipe => {
      const matchesSearch = recipe.titulo.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'Todos' || recipe.categoria?.nome === selectedCategory;
      const matchesOccasion = selectedOccasion === 'Todas' || recipe.ocasiao?.nome === selectedOccasion;
      return matchesSearch && matchesCategory && matchesOccasion;
    });
  }, [recipes, searchQuery, selectedCategory, selectedOccasion]);

  const handleToggleFavorite = async (id, currentValue, event) => {
    // Feedback visual imediato
    const button = event.currentTarget;
    if (button) {
      button.classList.add('favoriting');
      setTimeout(() => button.classList.remove('favoriting'), 300);
    }

    await toggleFavorite(id, currentValue);
  };

  return (
    <div className="recipe-list-screen">
      <div className="recipe-list-header">
        <button className="back-button" onClick={() => onNavigate('dashboard')}>
          <ChevronLeft size={24} />
        </button>
        <h2 className="recipe-list-title">Receitas</h2>
        <div style={{ width: 24 }} />
      </div>

      <div className="search-container">
        <div className="search-bar">
          <Search size={20} />
          <input
            type="text"
            placeholder="Buscar receitas..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="clear-button">
              <X size={20} />
            </button>
          )}
        </div>
      </div>

      <div className="filters-section">
        <div className="filter-group">
          <p className="filter-label">Categorias</p>
          <div className="filter-chips">
            <button
              className={`filter-chip ${selectedCategory === 'Todos' ? 'active' : ''}`}
              onClick={() => setSelectedCategory('Todos')}
            >
              Todos
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                className={`filter-chip ${selectedCategory === cat.nome ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat.nome)}
              >
                {cat.nome}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-group">
          <p className="filter-label">Ocasiões</p>
          <div className="filter-chips">
            <button
              className={`filter-chip ${selectedOccasion === 'Todas' ? 'active' : ''}`}
              onClick={() => setSelectedOccasion('Todas')}
            >
              Todas
            </button>
            {occasions.map(occ => (
              <button
                key={occ.id}
                className={`filter-chip ${selectedOccasion === occ.nome ? 'active' : ''}`}
                onClick={() => setSelectedOccasion(occ.nome)}
              >
                {occ.nome}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="recipe-list-content">
        {loading ? (
          <p className="results-count">Carregando receitas...</p>
        ) : (
          <>
            <p className="results-count">{filteredRecipes.length} receitas encontradas</p>

            {filteredRecipes.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--pomona-texto-muted-light)' }}>
                <p>Nenhuma receita encontrada.</p>
                <button
                  onClick={() => onNavigate('addRecipe')}
                  style={{
                    marginTop: '20px',
                    padding: '12px 24px',
                    background: 'var(--pomona-terracota)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '12px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer',
                  }}
                >
                  Adicionar Primeira Receita
                </button>
              </div>
            ) : (
              <div className="recipe-list">
                {filteredRecipes.map(recipe => (
                  <div
                    key={recipe.id}
                    className="recipe-card"
                    onClick={() => onNavigate('recipeDetail', recipe)}
                  >
                    <img
                      src={recipe.foto_url || 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=400&h=300&fit=crop'}
                      alt={recipe.titulo}
                      className="recipe-card-image"
                    />
                    <div className="recipe-card-content">
                      <h3 className="recipe-card-title">{recipe.titulo}</h3>
                      <p className="recipe-card-category">{recipe.categoria?.nome || 'Sem categoria'}</p>
                      <div className="recipe-card-footer">
                        <span className="recipe-card-time">{recipe.tempo_minutos} min</span>
                        <button
                          className="favorite-button-card"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleFavorite(recipe.id, recipe.favorita, e);
                          }}
                        >
                          <Heart
                            size={20}
                            fill={recipe.favorita ? '#DC2626' : 'none'}
                            stroke={recipe.favorita ? '#DC2626' : '#A08E7D'}
                            className="heart-icon"
                          />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <BottomNav currentTab="recipes" onNavigate={onNavigate} />
    </div>
  );
}

export default RecipeList;
