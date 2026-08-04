import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

// Cache em módulo: o catálogo de equivalências de medida é o mesmo para
// todos os usuários e muda raramente, então basta buscar uma vez por sessão.
let catalogCache = null;
let catalogPromise = null;

async function fetchCatalog() {
  if (catalogCache) return catalogCache;
  if (!catalogPromise) {
    catalogPromise = supabase
      .from('equivalencias_catalogo')
      .select('id, nome_normalizado, gramas_por_xicara')
      .order('nome_normalizado')
      .then(({ data, error }) => {
        if (error) {
          console.error('Erro ao buscar catálogo de equivalências:', error);
          catalogCache = [];
        } else {
          catalogCache = data || [];
        }
        return catalogCache;
      });
  }
  return catalogPromise;
}

export function useEquivalenciasCatalogo() {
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

  return { catalogo, loading };
}
