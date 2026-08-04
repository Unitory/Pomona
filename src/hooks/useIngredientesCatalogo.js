import { useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';

// Cache em módulo: o catálogo é o mesmo para todos os usuários autenticados
// e muda raramente, então basta buscar uma vez por sessão do app.
let catalogCache = null;
let catalogPromise = null;

function normalize(str) {
  return (str || '')
    .toString()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

async function fetchCatalog() {
  if (catalogCache) return catalogCache;
  if (!catalogPromise) {
    catalogPromise = supabase
      .from('ingredientes_catalogo')
      .select('id, nome, unidade_padrao')
      .order('nome')
      .then(({ data, error }) => {
        if (error) {
          console.error('Erro ao buscar catálogo de ingredientes:', error);
          catalogCache = [];
        } else {
          catalogCache = data || [];
        }
        return catalogCache;
      });
  }
  return catalogPromise;
}

export function useIngredientesCatalogo() {
  const [catalogo, setCatalogo] = useState(catalogCache || []);
  const [loading, setLoading] = useState(!catalogCache);

  useEffect(() => {
    let active = true;
    if (catalogCache) {
      setCatalogo(catalogCache);
      setLoading(false);
      return;
    }
    fetchCatalog().then((data) => {
      if (active) {
        setCatalogo(data);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Retorna sugestões: prioriza nomes que começam com o termo digitado,
  // depois nomes que apenas contêm o termo. Ignora acentos e caixa.
  const getSuggestions = (termo, limit = 6) => {
    const termoNormalizado = normalize(termo);
    if (!termoNormalizado) return [];

    const startsWith = [];
    const includes = [];

    for (const item of catalogo) {
      const nomeNormalizado = normalize(item.nome);
      if (nomeNormalizado.startsWith(termoNormalizado)) {
        startsWith.push(item);
      } else if (nomeNormalizado.includes(termoNormalizado)) {
        includes.push(item);
      }
      if (startsWith.length >= limit) break;
    }

    return [...startsWith, ...includes].slice(0, limit);
  };

  return { catalogo, loading, getSuggestions };
}

// Utilitário usado também pela função de foto (comparação de nomes vindos da IA
// com o catálogo, para sugerir correções na revisão).
export function useIngredienteNormalize() {
  const ref = useRef(normalize);
  return ref.current;
}
