import { useState, useEffect, useMemo } from 'react';
import { Search, ChevronRight, User } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useRecipes } from '../hooks/useRecipes';
import { useCategories } from '../hooks/useCategories';
import '../styles/Dashboard.css';
import BottomNav from '../components/BottomNav';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Bom dia';
  if (hour < 18) return 'Boa tarde';
  return 'Boa noite';
}

function Dashboard({ onNavigate }) {
  const { recipes, loading } = useRecipes();
  const { categories } = useCategories();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [touchStartX, setTouchStartX] = useState(null);
  const [touchDeltaX, setTouchDeltaX] = useState(0);
  const [userName, setUserName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todas');
  const [touchStartY, setTouchStartY] = useState(null);

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const name = user.user_metadata?.name || user.email?.split('@')[0] || 'Usuário';
        setUserName(name.charAt(0).toUpperCase() + name.slice(1));
        setAvatarUrl(user.user_metadata?.avatar_url || '');
      }
    };
    getUser();
  }, []);

  const filteredRecipes = useMemo(() => {
    if (selectedCategory === 'Todas') return recipes;
    return recipes.filter((r) => r.categoria?.nome === selectedCategory);
  }, [recipes, selectedCategory]);

  const suggestions = useMemo(() => {
    const seasonalOccasions = ['Natal', 'Ano Novo', 'Páscoa', 'Festa Junina'];

    const seasonal = filteredRecipes.filter(r =>
      r.ocasiao && seasonalOccasions.includes(r.ocasiao.nome)
    );

    if (seasonal.length > 0) return seasonal.slice(0, 5);
    return filteredRecipes.slice(0, 5);
  }, [filteredRecipes]);

  const mostAccessed = useMemo(() => {
    return [...filteredRecipes]
      .sort((a, b) => (b.contador_acessos || 0) - (a.contador_acessos || 0))
      .slice(0, 4);
  }, [filteredRecipes]);

  // Evita ficar num slide fora do range quando a lista de sugestões muda
  // (ex: ao trocar de categoria).
  useEffect(() => {
    if (currentSlide > suggestions.length - 1) {
      setCurrentSlide(0);
    }
  }, [suggestions.length, currentSlide]);

  const SWIPE_THRESHOLD = 40;

  const handleCarouselTouchStart = (e) => {
    setTouchStartX(e.touches[0].clientX);
    setTouchStartY(e.touches[0].clientY);
    setTouchDeltaX(0);
  };

  const handleCarouselTouchMove = (e) => {
    if (touchStartX === null || touchStartY === null) return;

    const deltaX = e.touches[0].clientX - touchStartX;
    const deltaY = e.touches[0].clientY - touchStartY;

    // Se o movimento for mais horizontal que vertical, trata como swipe do carousel
    // Caso contrário, deixa o scroll vertical funcionar naturalmente
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      // Movimento horizontal predominante - previne scroll para processar swipe
      e.preventDefault();
      setTouchDeltaX(deltaX);
    }
  };

  const handleCarouselTouchEnd = () => {
    if (touchStartX === null) return;
    if (touchDeltaX < -SWIPE_THRESHOLD && currentSlide < suggestions.length - 1) {
      setCurrentSlide((s) => s + 1);
    } else if (touchDeltaX > SWIPE_THRESHOLD && currentSlide > 0) {
      setCurrentSlide((s) => s - 1);
    }
    setTouchStartX(null);
    setTouchStartY(null);
    setTouchDeltaX(0);
  };

  return (
    <div className="dashboard-screen">
      <div className="dashboard-content">
        <div className="dashboard-header">
          <div className="dashboard-header-top">
            <div>
              <p className="dashboard-eyebrow">{getGreeting()}</p>
              <h2 className="dashboard-greeting">{userName || 'Chef'}</h2>
              <p className="dashboard-subtext">O que vamos cozinhar hoje?</p>
            </div>
            <button
              type="button"
              className="dashboard-avatar-button"
              onClick={() => onNavigate('profile')}
              aria-label="Ir para o perfil"
            >
              {avatarUrl ? (
                <img src={avatarUrl} alt="Foto de perfil" />
              ) : (
                <User size={20} />
              )}
            </button>
          </div>
        </div>

        <div className="dashboard-search" onClick={() => onNavigate('recipeList')}>
          <Search size={20} />
          <span>Buscar receitas...</span>
        </div>

        {categories.length > 0 && (
          <div className="dashboard-categories">
            <h3 className="dashboard-categories-title">Categorias</h3>
            <div className="dashboard-chip-row">
              <button
                className={`dashboard-chip ${selectedCategory === 'Todas' ? 'active' : ''}`}
                onClick={() => setSelectedCategory('Todas')}
              >
                Todas
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  className={`dashboard-chip ${selectedCategory === cat.nome ? 'active' : ''}`}
                  onClick={() => setSelectedCategory(cat.nome)}
                >
                  {cat.nome}
                </button>
              ))}
            </div>
          </div>
        )}

        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center', color: 'var(--pomona-texto-muted-light)' }}>
            Carregando receitas...
          </div>
        ) : recipes.length === 0 ? (
          <div style={{ padding: '60px 24px', textAlign: 'center' }}>
            <p style={{ color: 'var(--pomona-texto-muted-light)', marginBottom: '20px' }}>
              Você ainda não tem receitas cadastradas
            </p>
            <button
              onClick={() => onNavigate('addRecipe')}
              style={{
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
        ) : filteredRecipes.length === 0 ? (
          <div style={{ padding: '60px 24px', textAlign: 'center' }}>
            <p style={{ color: 'var(--pomona-texto-muted-light)' }}>
              Nenhuma receita em "{selectedCategory}" ainda
            </p>
          </div>
        ) : (
          <>
            {suggestions.length > 0 && (
              <section className="dashboard-section">
                <h3 className="section-title">Sugestões pra hoje</h3>
                <div className="carousel">
                  <div
                    className="carousel-track"
                    style={{
                      transform: `translateX(calc(-${currentSlide * 100}% + ${touchDeltaX}px))`,
                      transition: touchStartX !== null ? 'none' : 'transform 0.3s ease',
                    }}
                    onTouchStart={handleCarouselTouchStart}
                    onTouchMove={handleCarouselTouchMove}
                    onTouchEnd={handleCarouselTouchEnd}
                  >
                    {suggestions.map((recipe) => (
                      <div
                        key={recipe.id}
                        className={`carousel-card ${recipe.ocasiao ? 'seasonal' : ''}`}
                        onClick={() => onNavigate('recipeDetail', recipe)}
                      >
                        <img
                          src={recipe.foto_url || 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=400&h=300&fit=crop'}
                          alt={recipe.titulo}
                          className="carousel-image"
                        />
                        <div className="carousel-content">
                          {recipe.ocasiao && <span className="seasonal-badge">{recipe.ocasiao.nome}</span>}
                          <h4 className="carousel-title">{recipe.titulo}</h4>
                          <p className="carousel-time">{recipe.tempo_minutos} min</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  {suggestions.length > 1 && (
                    <div className="carousel-dots">
                      {suggestions.map((_, index) => (
                        <button
                          key={index}
                          className={`carousel-dot ${index === currentSlide ? 'active' : ''}`}
                          onClick={() => setCurrentSlide(index)}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </section>
            )}

            {mostAccessed.length > 0 && (
              <section className="dashboard-section">
                <div className="section-header">
                  <h3 className="section-title">Mais acessadas</h3>
                  <button className="see-all-button" onClick={() => onNavigate('recipeList')}>
                    Ver todas <ChevronRight size={16} />
                  </button>
                </div>
                <div className="recipe-grid">
                  {mostAccessed.map((recipe) => (
                    <div
                      key={recipe.id}
                      className="recipe-mini-card"
                      onClick={() => onNavigate('recipeDetail', recipe)}
                    >
                      <img
                        src={recipe.foto_url || 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=400&h=300&fit=crop'}
                        alt={recipe.titulo}
                        className="recipe-mini-image"
                      />
                      <div className="recipe-mini-content">
                        <h4 className="recipe-mini-title">{recipe.titulo}</h4>
                        <p className="recipe-mini-time">{recipe.tempo_minutos} min</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>

      <BottomNav currentTab="home" onNavigate={onNavigate} />
    </div>
  );
}

export default Dashboard;
