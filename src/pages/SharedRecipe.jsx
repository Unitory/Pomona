import { useState, useEffect } from 'react';
import { Clock, Users, Download, Loader2, ChefHat } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { fetchSharedRecipe, importSharedRecipe } from '../hooks/useSharing';
import { formatQuantity } from '../utils/unitConverter';
import '../styles/SharedRecipe.css';

const PENDING_IMPORT_KEY = 'pomona_pending_import';

function SharedRecipe({ token, onNavigate }) {
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [importing, setImporting] = useState(false);
  const [imported, setImported] = useState(false);

  useEffect(() => {
    let active = true;
    fetchSharedRecipe(token)
      .then((data) => {
        if (active) setRecipe(data);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Não foi possível carregar essa receita.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  const handleImport = async () => {
    setError('');
    setImporting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        // Guarda o token pra importar automaticamente depois do login/cadastro.
        sessionStorage.setItem(PENDING_IMPORT_KEY, token);
        onNavigate('login');
        return;
      }

      const novaReceita = await importSharedRecipe(recipe);
      setImported(true);
      setTimeout(() => onNavigate('recipeDetail', novaReceita), 900);
    } catch (err) {
      setError(err.message || 'Erro ao importar a receita.');
    } finally {
      setImporting(false);
    }
  };

  if (loading) {
    return (
      <div className="shared-recipe-screen">
        <div className="shared-recipe-loading">
          <Loader2 size={28} className="spinner" />
          <p>Carregando receita...</p>
        </div>
      </div>
    );
  }

  if (error && !recipe) {
    return (
      <div className="shared-recipe-screen">
        <div className="shared-recipe-loading">
          <p>{error}</p>
          <button className="shared-recipe-cta" onClick={() => onNavigate('login')}>
            Ir para o Pomona
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="shared-recipe-screen">
      <div className="shared-recipe-banner">
        <ChefHat size={18} />
        Receita compartilhada no Pomona
      </div>

      <div className="shared-recipe-content">
        <img
          src={recipe.foto_url || 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=400&h=300&fit=crop'}
          alt={recipe.titulo}
          className="shared-recipe-image"
        />

        <div className="shared-recipe-info">
          <h1 className="shared-recipe-title">{recipe.titulo}</h1>

          <div className="shared-recipe-meta">
            {recipe.tempo_minutos && (
              <div className="shared-recipe-meta-item">
                <Clock size={16} />
                <span>{recipe.tempo_minutos} min</span>
              </div>
            )}
            {recipe.rendimento_base && (
              <div className="shared-recipe-meta-item">
                <Users size={16} />
                <span>{recipe.rendimento_base} {recipe.rendimento_unidade || 'porções'}</span>
              </div>
            )}
          </div>

          <h3 className="shared-recipe-section-title">Ingredientes</h3>
          <div className="shared-recipe-list">
            {recipe.ingredientes?.map((ing, i) => (
              <div key={i} className="shared-recipe-list-item">
                <div className="shared-recipe-bullet" />
                <span>
                  {formatQuantity(ing.quantidade)} {ing.unidade} de {ing.nome}
                </span>
              </div>
            ))}
          </div>

          <h3 className="shared-recipe-section-title">Modo de preparo</h3>
          <div className="shared-recipe-steps">
            {recipe.passos?.map((step, i) => (
              <div key={i} className="shared-recipe-step">
                <div className="shared-recipe-step-number">{i + 1}</div>
                <p>{step.texto}</p>
              </div>
            ))}
          </div>

          {recipe.observacoes && (
            <div className="shared-recipe-notes">
              <p className="notes-title">💡 Dica</p>
              <p>{recipe.observacoes}</p>
            </div>
          )}
        </div>
      </div>

      <div className="shared-recipe-footer">
        {error && <p className="shared-recipe-error">{error}</p>}
        <button
          className="shared-recipe-cta"
          onClick={handleImport}
          disabled={importing || imported}
        >
          {imported ? (
            'Receita salva!'
          ) : importing ? (
            <><Loader2 size={18} className="spinner" /> Salvando...</>
          ) : (
            <><Download size={18} /> Salvar na minha conta</>
          )}
        </button>
      </div>
    </div>
  );
}

export default SharedRecipe;
