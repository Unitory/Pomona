import { supabase } from '../lib/supabase';

// Gera (ou reaproveita) um link de compartilhamento para uma receita do
// usuário logado. Retorna a URL completa pronta pra copiar/enviar.
export async function createShareLink(receitaId) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Usuário não autenticado');

  // Reaproveita um link já existente pra essa receita, se houver, em vez
  // de gerar um novo token toda vez que a pessoa clicar em "Compartilhar".
  const { data: existing, error: existingError } = await supabase
    .from('compartilhamentos')
    .select('id')
    .eq('receita_id', receitaId)
    .eq('criado_por', user.id)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (existingError) throw existingError;

  let token = existing?.id;

  if (!token) {
    const { data, error } = await supabase
      .from('compartilhamentos')
      .insert({ receita_id: receitaId, criado_por: user.id })
      .select('id')
      .single();

    if (error) throw error;
    token = data.id;
  }

  return `${window.location.origin}/r/${token}`;
}

// Busca os dados de uma receita compartilhada a partir do token do link.
// Funciona mesmo sem sessão (usuário anônimo), via function pública no banco.
export async function fetchSharedRecipe(token) {
  const { data, error } = await supabase.rpc('get_receita_compartilhada', {
    p_token: token,
  });

  if (error) throw error;
  if (!data) throw new Error('Link inválido ou receita não encontrada');

  return data;
}

// Importa uma receita compartilhada para a conta do usuário logado no
// momento, criando uma cópia independente (o usuário pode editar à vontade
// sem afetar a receita original).
export async function importSharedRecipe(sharedRecipe) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Usuário não autenticado');

  const { data: novaReceita, error: receitaError } = await supabase
    .from('receitas')
    .insert({
      user_id: user.id,
      titulo: sharedRecipe.titulo,
      categoria_id: sharedRecipe.categoria_id || null,
      tempo_minutos: sharedRecipe.tempo_minutos,
      rendimento_base: sharedRecipe.rendimento_base,
      rendimento_unidade: sharedRecipe.rendimento_unidade || 'porções',
      foto_url: sharedRecipe.foto_url || null,
      observacoes: sharedRecipe.observacoes || null,
      favorita: false,
    })
    .select()
    .single();

  if (receitaError) throw receitaError;

  if (sharedRecipe.ingredientes?.length > 0) {
    const ingredientes = sharedRecipe.ingredientes.map((ing, index) => ({
      receita_id: novaReceita.id,
      quantidade: ing.quantidade,
      unidade: ing.unidade,
      nome: ing.nome,
      ordem: index,
    }));
    const { error } = await supabase.from('ingredientes').insert(ingredientes);
    if (error) throw error;
  }

  if (sharedRecipe.passos?.length > 0) {
    const passos = sharedRecipe.passos.map((passo, index) => ({
      receita_id: novaReceita.id,
      ordem: index,
      texto: passo.texto,
      tempo_minutos: passo.tempo_minutos || null,
    }));
    const { error } = await supabase.from('passos').insert(passos);
    if (error) throw error;
  }

  return novaReceita;
}
