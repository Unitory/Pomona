import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export function useCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('categorias')
        .select('*')
        .order('nome');

      if (error) throw error;

      setCategories(data || []);
    } catch (err) {
      console.error('Erro ao buscar categorias:', err);
    } finally {
      setLoading(false);
    }
  };

  return { categories, loading };
}

export function useOccasions() {
  const [occasions, setOccasions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOccasions();
  }, []);

  const fetchOccasions = async () => {
    try {
      const { data, error } = await supabase
        .from('ocasioes')
        .select('*')
        .order('nome');

      if (error) throw error;

      setOccasions(data || []);
    } catch (err) {
      console.error('Erro ao buscar ocasiões:', err);
    } finally {
      setLoading(false);
    }
  };

  return { occasions, loading };
}
