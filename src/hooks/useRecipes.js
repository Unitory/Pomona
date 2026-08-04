import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export function useRecipes() {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchRecipes();
  }, []);

  const fetchRecipes = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');

      const { data: recipesData, error: recipesError } = await supabase
        .from('receitas')
        .select(`
          *,
          categoria:categorias(id, nome),
          ocasiao:ocasioes(id, nome)
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (recipesError) throw recipesError;

      // Buscar ingredientes e passos para cada receita
      const recipesWithDetails = await Promise.all(
        recipesData.map(async (recipe) => {
          const [ingredientesRes, passosRes] = await Promise.all([
            supabase
              .from('ingredientes')
              .select('*')
              .eq('receita_id', recipe.id)
              .order('ordem'),
            supabase
              .from('passos')
              .select('*')
              .eq('receita_id', recipe.id)
              .order('ordem'),
          ]);

          return {
            ...recipe,
            ingredientes: ingredientesRes.data || [],
            passos: passosRes.data || [],
          };
        })
      );

      setRecipes(recipesWithDetails);
    } catch (err) {
      setError(err.message);
      console.error('Erro ao buscar receitas:', err);
    } finally {
      setLoading(false);
    }
  };

  const createRecipe = async (recipeData) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');

      // Criar receita
      const { data: recipe, error: recipeError } = await supabase
        .from('receitas')
        .insert({
          user_id: user.id,
          titulo: recipeData.titulo,
          categoria_id: recipeData.categoria_id,
          ocasiao_id: recipeData.ocasiao_id || null,
          tempo_minutos: recipeData.tempo_minutos,
          rendimento_base: recipeData.rendimento_base,
          rendimento_unidade: recipeData.rendimento_unidade || 'porções',
          foto_url: recipeData.foto_url || null,
          observacoes: recipeData.observacoes || null,
          favorita: false,
        })
        .select()
        .single();

      if (recipeError) throw recipeError;

      // Inserir ingredientes
      if (recipeData.ingredientes?.length > 0) {
        const ingredientes = recipeData.ingredientes.map((ing, index) => ({
          receita_id: recipe.id,
          quantidade: ing.quantidade,
          unidade: ing.unidade,
          nome: ing.nome,
          ordem: index,
        }));

        const { error: ingError } = await supabase
          .from('ingredientes')
          .insert(ingredientes);

        if (ingError) throw ingError;
      }

      // Inserir passos
      if (recipeData.passos?.length > 0) {
        const passos = recipeData.passos.map((passo, index) => ({
          receita_id: recipe.id,
          ordem: index,
          texto: passo.texto,
          tempo_minutos: passo.tempo_minutos || null,
        }));

        const { error: passosError } = await supabase
          .from('passos')
          .insert(passos);

        if (passosError) throw passosError;
      }

      await fetchRecipes();
      return recipe;
    } catch (err) {
      console.error('Erro ao criar receita:', err);
      throw err;
    }
  };

  const updateRecipe = async (recipeId, recipeData) => {
    try {
      // Atualizar receita
      const { error: recipeError } = await supabase
        .from('receitas')
        .update({
          titulo: recipeData.titulo,
          categoria_id: recipeData.categoria_id,
          ocasiao_id: recipeData.ocasiao_id || null,
          tempo_minutos: recipeData.tempo_minutos,
          rendimento_base: recipeData.rendimento_base,
          rendimento_unidade: recipeData.rendimento_unidade || 'porções',
          foto_url: recipeData.foto_url || null,
          observacoes: recipeData.observacoes || null,
        })
        .eq('id', recipeId);

      if (recipeError) throw recipeError;

      // Deletar ingredientes e passos antigos
      await Promise.all([
        supabase.from('ingredientes').delete().eq('receita_id', recipeId),
        supabase.from('passos').delete().eq('receita_id', recipeId),
      ]);

      // Inserir novos ingredientes
      if (recipeData.ingredientes?.length > 0) {
        const ingredientes = recipeData.ingredientes.map((ing, index) => ({
          receita_id: recipeId,
          quantidade: ing.quantidade,
          unidade: ing.unidade,
          nome: ing.nome,
          ordem: index,
        }));

        const { error: ingError } = await supabase
          .from('ingredientes')
          .insert(ingredientes);

        if (ingError) throw ingError;
      }

      // Inserir novos passos
      if (recipeData.passos?.length > 0) {
        const passos = recipeData.passos.map((passo, index) => ({
          receita_id: recipeId,
          ordem: index,
          texto: passo.texto,
          tempo_minutos: passo.tempo_minutos || null,
        }));

        const { error: passosError } = await supabase
          .from('passos')
          .insert(passos);

        if (passosError) throw passosError;
      }

      await fetchRecipes();
    } catch (err) {
      console.error('Erro ao atualizar receita:', err);
      throw err;
    }
  };

  const deleteRecipe = async (recipeId) => {
    try {
      const { error } = await supabase
        .from('receitas')
        .delete()
        .eq('id', recipeId);

      if (error) throw error;

      await fetchRecipes();
    } catch (err) {
      console.error('Erro ao deletar receita:', err);
      throw err;
    }
  };

  const toggleFavorite = async (recipeId, currentValue) => {
    try {
      const { error } = await supabase
        .from('receitas')
        .update({ favorita: !currentValue })
        .eq('id', recipeId);

      if (error) throw error;

      await fetchRecipes();
    } catch (err) {
      console.error('Erro ao atualizar favorita:', err);
      throw err;
    }
  };

  const incrementAccessCount = async (recipeId) => {
    try {
      const { error } = await supabase.rpc('increment_access_count', {
        recipe_id: recipeId,
      });

      if (error) {
        // Fallback: atualizar manualmente se a function não existir
        const recipe = recipes.find(r => r.id === recipeId);
        if (recipe) {
          await supabase
            .from('receitas')
            .update({ contador_acessos: (recipe.contador_acessos || 0) + 1 })
            .eq('id', recipeId);
        }
      }
    } catch (err) {
      console.error('Erro ao incrementar contador:', err);
    }
  };

  return {
    recipes,
    loading,
    error,
    fetchRecipes,
    createRecipe,
    updateRecipe,
    deleteRecipe,
    toggleFavorite,
    incrementAccessCount,
  };
}
