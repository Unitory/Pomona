import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export function useEquivalencias() {
  const [equivalencias, setEquivalencias] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchEquivalencias();
  }, []);

  const fetchEquivalencias = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');

      const { data, error } = await supabase
        .from('equivalencias')
        .select('*')
        .eq('user_id', user.id)
        .order('nome_normalizado');

      if (error) throw error;

      setEquivalencias(data || []);
    } catch (err) {
      console.error('Erro ao buscar equivalências:', err);
    } finally {
      setLoading(false);
    }
  };

  const addEquivalencia = async (nome, gramasXicara) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');

      const { data, error } = await supabase
        .from('equivalencias')
        .insert({
          user_id: user.id,
          nome_normalizado: nome.toLowerCase().trim(),
          gramas_por_xicara: parseFloat(gramasXicara),
        })
        .select()
        .single();

      if (error) throw error;

      setEquivalencias([...equivalencias, data]);
      return data;
    } catch (err) {
      console.error('Erro ao adicionar equivalência:', err);
      throw err;
    }
  };

  const updateEquivalencia = async (id, gramasXicara) => {
    try {
      const { error } = await supabase
        .from('equivalencias')
        .update({ gramas_por_xicara: parseFloat(gramasXicara) })
        .eq('id', id);

      if (error) throw error;

      await fetchEquivalencias();
    } catch (err) {
      console.error('Erro ao atualizar equivalência:', err);
      throw err;
    }
  };

  const deleteEquivalencia = async (id) => {
    try {
      const { error } = await supabase
        .from('equivalencias')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setEquivalencias(equivalencias.filter(eq => eq.id !== id));
    } catch (err) {
      console.error('Erro ao deletar equivalência:', err);
      throw err;
    }
  };

  return {
    equivalencias,
    loading,
    fetchEquivalencias,
    addEquivalencia,
    updateEquivalencia,
    deleteEquivalencia,
  };
}
