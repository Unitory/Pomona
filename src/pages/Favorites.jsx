import { Heart, ChevronLeft } from 'lucide-react';
import { useRecipes } from '../hooks/useRecipes';
import '../styles/Favorites.css';

function Favorites({ onNavigate }) {
  const { recipes, loading, toggleFavorite } = useRecipes();

  const favoriteRecipes = recipes.filter(recipe => recipe.favorita);

  const handleToggleFavorite = async (id, currentValue, event) => {
    event.stopPropagation();

    // Feedback visual
    const button = event.currentTarget;
    if (button) {
      button.classList.add('favoriting');
      setTimeout(() => button.classList.remove('favoriting'), 300);
    }

    await toggleFavorite(id, currentValue);
  };

  return (
    <div className="favorites-screen">
      <div className="favorites-header">
        <div className="favorites-header-top">
          <button className="back-button" onClick={() => onNavigate('profile')}>
            <ChevronLeft size={24} />
          </button>
          <h1 className="favorites-title">
            <Heart size={28} fill="#DC2626" stroke="#DC2626" />
            Minhas Favoritas
          </h1>
          <div style={{ width: 40 }} />
        </div>
        <p className="favorites-subtitle">
          {favoriteRecipes.length} {favoriteRecipes.length === 1 ? 'receita' : 'receitas'}
        </p>
      </div>

      <div className="favorites-content">
        {loading ? (
          <div className="favorites-loading">
            <p>Carregando receitas...</p>
          </div>
        ) : favoriteRecipes.length === 0 ? (
          <div className="favorites-empty">
            <Heart size={64} stroke="#E5E7EB" fill="none" />
            <h3>Nenhuma receita favorita</h3>
            <p>Toque no ❤️ nas receitas que você mais gosta para vê-las aqui</p>
            <button
              className="favorites-empty-button"
              onClick={() => onNavigate('recipeList')}
            >
              Explorar Receitas
            </button>
          </div>
        ) : (
          <div className="favorites-grid">
            {favoriteRecipes.map(recipe => (
              <div
                key={recipe.id}
                className="favorite-card"
                onClick={() => onNavigate('recipeDetail', recipe)}
              >
                <div className="favorite-card-image-wrapper">
                  <img
                    src={recipe.foto_url || 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=400&h=300&fit=crop'}
                    alt={recipe.titulo}
                    className="favorite-card-image"
                  />
                  <button
                    className="favorite-card-heart"
                    onClick={(e) => handleToggleFavorite(recipe.id, recipe.favorita, e)}
                  >
                    <Heart
                      size={20}
                      fill="#DC2626"
                      stroke="#DC2626"
                      className="heart-icon"
                    />
                  </button>
                </div>
                <div className="favorite-card-content">
                  <h3 className="favorite-card-title">{recipe.titulo}</h3>
                  <div className="favorite-card-meta">
                    <span className="favorite-card-category">
                      {recipe.categoria?.nome || 'Sem categoria'}
                    </span>
                    <span className="favorite-card-time">
                      {recipe.tempo_minutos} min
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Favorites;
