import { supabase } from '../lib/supabase';

export function useStorage() {
  const uploadRecipePhoto = async (file) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');

      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;

      const { data, error } = await supabase.storage
        .from('receitas')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (error) throw error;

      const { data: { publicUrl } } = supabase.storage
        .from('receitas')
        .getPublicUrl(fileName);

      return publicUrl;
    } catch (err) {
      console.error('Erro ao fazer upload:', err);
      throw err;
    }
  };

  const uploadAvatar = async (file) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuário não autenticado');

      const fileExt = file.name.split('.').pop();
      // Nome fixo por usuário: upload novo sempre substitui o avatar anterior.
      const fileName = `${user.id}/avatar.${fileExt}`;

      const { error } = await supabase.storage
        .from('receitas')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: true,
        });

      if (error) throw error;

      const { data: { publicUrl } } = supabase.storage
        .from('receitas')
        .getPublicUrl(fileName);

      // Cache-busting: como o arquivo é sobrescrito com o mesmo nome, adiciona
      // um parâmetro para o navegador não usar uma versão antiga em cache.
      return `${publicUrl}?t=${Date.now()}`;
    } catch (err) {
      console.error('Erro ao fazer upload do avatar:', err);
      throw err;
    }
  };

  const deleteRecipePhoto = async (photoUrl) => {
    try {
      if (!photoUrl) return;

      const path = photoUrl.split('/receitas/')[1];
      if (!path) return;

      const { error } = await supabase.storage
        .from('receitas')
        .remove([path]);

      if (error) throw error;
    } catch (err) {
      console.error('Erro ao deletar foto:', err);
    }
  };

  return {
    uploadRecipePhoto,
    uploadAvatar,
    deleteRecipePhoto,
  };
}
