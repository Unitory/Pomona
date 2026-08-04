import { useState, useEffect } from 'react';
import { ChevronLeft, Plus, X, Upload, Image as ImageIcon } from 'lucide-react';
import { useRecipes } from '../hooks/useRecipes';
import { useCategories, useOccasions } from '../hooks/useCategories';
import { useStorage } from '../hooks/useStorage';
import IngredientAutocomplete from '../components/IngredientAutocomplete';
import ImagePicker from '../components/ImagePicker';
import '../styles/AddRecipeManual.css';

function EditRecipe({ recipe, onNavigate }) {
  const { updateRecipe } = useRecipes();
  const { categories } = useCategories();
  const { occasions } = useOccasions();
  const { uploadRecipePhoto, deleteRecipePhoto } = useStorage();

  const [loading, setLoading] = useState(false);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(recipe?.foto_url || '');
  const [photoChanged, setPhotoChanged] = useState(false);
  const [showImagePicker, setShowImagePicker] = useState(false);

  const [formData, setFormData] = useState({
    titulo: recipe?.titulo || '',
    categoria_id: recipe?.categoria_id || '',
    ocasiao_id: recipe?.ocasiao_id || '',
    tempo_minutos: recipe?.tempo_minutos || '',
    rendimento_base: recipe?.rendimento_base || '',
    rendimento_unidade: recipe?.rendimento_unidade || 'porções',
    observacoes: recipe?.observacoes || '',
  });

  const [ingredientes, setIngredientes] = useState(
    recipe?.ingredientes?.length > 0
      ? recipe.ingredientes.map(ing => ({
          quantidade: ing.quantidade,
          unidade: ing.unidade,
          nome: ing.nome,
        }))
      : [{ quantidade: '', unidade: 'unidade', nome: '' }]
  );

  const [passos, setPassos] = useState(
    recipe?.passos?.length > 0
      ? recipe.passos.map(p => ({
          texto: p.texto,
          tempo_minutos: p.tempo_minutos || '',
        }))
      : [{ texto: '', tempo_minutos: '' }]
  );

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      setPhotoChanged(true);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageSelect = (imageUrl) => {
    setPhotoPreview(imageUrl);
    setPhotoFile(null);
    setPhotoChanged(true);
    setFormData({ ...formData, foto_url: imageUrl });
  };

  const addIngrediente = () => {
    setIngredientes([...ingredientes, { quantidade: '', unidade: 'unidade', nome: '' }]);
  };

  const removeIngrediente = (index) => {
    setIngredientes(ingredientes.filter((_, i) => i !== index));
  };

  const updateIngrediente = (index, field, value) => {
    const updated = [...ingredientes];
    updated[index][field] = value;
    setIngredientes(updated);
  };

  const addPasso = () => {
    setPassos([...passos, { texto: '', tempo_minutos: '' }]);
  };

  const removePasso = (index) => {
    setPassos(passos.filter((_, i) => i !== index));
  };

  const updatePasso = (index, field, value) => {
    const updated = [...passos];
    updated[index][field] = value;
    setPassos(updated);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      let foto_url = recipe.foto_url;

      if (photoChanged) {
        // Deletar foto antiga se existir (apenas se for do storage)
        if (recipe.foto_url && recipe.foto_url.includes('supabase')) {
          await deleteRecipePhoto(recipe.foto_url);
        }

        // Upload nova foto se selecionada
        if (photoFile) {
          foto_url = await uploadRecipePhoto(photoFile);
        } else if (formData.foto_url) {
          // Se foi selecionada uma URL de banco de imagens
          foto_url = formData.foto_url;
        } else {
          foto_url = null;
        }
      }

      const recipeData = {
        ...formData,
        tempo_minutos: parseInt(formData.tempo_minutos) || 0,
        rendimento_base: parseFloat(formData.rendimento_base) || 1,
        categoria_id: parseInt(formData.categoria_id) || null,
        ocasiao_id: formData.ocasiao_id ? parseInt(formData.ocasiao_id) : null,
        foto_url,
        ingredientes: ingredientes
          .filter(ing => ing.nome.trim())
          .map(ing => ({
            quantidade: parseFloat(ing.quantidade) || 0,
            unidade: ing.unidade,
            nome: ing.nome,
          })),
        passos: passos
          .filter(p => p.texto.trim())
          .map(p => ({
            texto: p.texto,
            tempo_minutos: p.tempo_minutos ? parseInt(p.tempo_minutos) : null,
          })),
      };

      await updateRecipe(recipe.id, recipeData);
      alert('Receita atualizada com sucesso!');
      onNavigate('recipeList');
    } catch (err) {
      alert(`Erro ao atualizar receita: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  if (!recipe) {
    return (
      <div className="add-recipe-manual-screen">
        <div className="add-recipe-header">
          <button className="back-button" onClick={() => onNavigate('recipeList')}>
            <ChevronLeft size={24} />
          </button>
          <h2 className="add-recipe-title">Editar Receita</h2>
          <div style={{ width: 24 }} />
        </div>
        <div style={{ padding: '40px', textAlign: 'center' }}>
          <p>Receita não encontrada</p>
        </div>
      </div>
    );
  }

  return (
    <div className="add-recipe-manual-screen">
      <div className="add-recipe-header">
        <button className="back-button" onClick={() => onNavigate('recipeDetail', recipe)}>
          <ChevronLeft size={24} />
        </button>
        <h2 className="add-recipe-title">Editar Receita</h2>
        <div style={{ width: 24 }} />
      </div>

      <form className="add-recipe-form" onSubmit={handleSubmit}>
        <div className="form-section">
          <div className="photo-upload-container">
            <label className="photo-upload">
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                style={{ display: 'none' }}
              />
              {photoPreview ? (
                <div style={{ position: 'relative' }}>
                  <img src={photoPreview} alt="Preview" className="photo-preview" />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setPhotoPreview('');
                      setPhotoFile(null);
                      setPhotoChanged(true);
                    }}
                    style={{
                      position: 'absolute',
                      top: '8px',
                      right: '8px',
                      background: 'rgba(0,0,0,0.6)',
                      color: 'white',
                      border: 'none',
                      borderRadius: '50%',
                      width: '32px',
                      height: '32px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <X size={20} />
                  </button>
                </div>
              ) : (
                <div className="photo-placeholder">
                  <Upload size={32} />
                  <span>Upload de Foto</span>
                </div>
              )}
            </label>
            <button
              type="button"
              className="image-search-button"
              onClick={() => setShowImagePicker(true)}
            >
              <ImageIcon size={20} />
              <span>Buscar Imagem</span>
            </button>
          </div>
        </div>

        <div className="form-section">
          <h3 className="section-title">Informações Básicas</h3>

          <div className="form-group">
            <label className="form-label">Nome da Receita *</label>
            <input
              type="text"
              className="form-input"
              value={formData.titulo}
              onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Categoria</label>
              <select
                className="form-select"
                value={formData.categoria_id}
                onChange={(e) => setFormData({ ...formData, categoria_id: e.target.value })}
              >
                <option value="">Selecione...</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.nome}</option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Ocasião</label>
              <select
                className="form-select"
                value={formData.ocasiao_id}
                onChange={(e) => setFormData({ ...formData, ocasiao_id: e.target.value })}
              >
                <option value="">Nenhuma</option>
                {occasions.map(occ => (
                  <option key={occ.id} value={occ.id}>{occ.nome}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Tempo (min) *</label>
              <input
                type="number"
                className="form-input"
                value={formData.tempo_minutos}
                onChange={(e) => setFormData({ ...formData, tempo_minutos: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Rendimento *</label>
              <input
                type="number"
                step="0.5"
                className="form-input"
                value={formData.rendimento_base}
                onChange={(e) => setFormData({ ...formData, rendimento_base: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Unidade</label>
              <input
                type="text"
                className="form-input"
                value={formData.rendimento_unidade}
                onChange={(e) => setFormData({ ...formData, rendimento_unidade: e.target.value })}
                placeholder="porções"
              />
            </div>
          </div>
        </div>

        <div className="form-section">
          <div className="section-header">
            <h3 className="section-title">Ingredientes</h3>
            <button type="button" className="add-button" onClick={addIngrediente}>
              <Plus size={20} />
            </button>
          </div>

          {ingredientes.map((ing, index) => (
            <div key={index} className="ingredient-row">
              <input
                type="number"
                step="0.01"
                className="form-input small"
                placeholder="Qtd"
                value={ing.quantidade}
                onChange={(e) => updateIngrediente(index, 'quantidade', e.target.value)}
              />
              <select
                className="form-select small"
                value={ing.unidade}
                onChange={(e) => updateIngrediente(index, 'unidade', e.target.value)}
              >
                <option value="unidade">un</option>
                <option value="grama">g</option>
                <option value="kg">kg</option>
                <option value="ml">ml</option>
                <option value="litro">L</option>
                <option value="xícara">xíc</option>
                <option value="colher de sopa">c.s</option>
                <option value="colher de chá">c.c</option>
                <option value="dente">dente</option>
                <option value="folha">folha</option>
                <option value="fatia">fatia</option>
                <option value="lata">lata</option>
                <option value="tablete">tablete</option>
                <option value="ramo">ramo</option>
                <option value="caixa">caixa</option>
              </select>
              <IngredientAutocomplete
                className="form-input flex"
                placeholder="Nome do ingrediente"
                value={ing.nome}
                onChange={(nome) => updateIngrediente(index, 'nome', nome)}
                onSelect={(item) => {
                  if (item.unidade_padrao) {
                    updateIngrediente(index, 'unidade', item.unidade_padrao);
                  }
                }}
              />
              {ingredientes.length > 1 && (
                <button
                  type="button"
                  className="remove-button"
                  onClick={() => removeIngrediente(index)}
                >
                  <X size={20} />
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="form-section">
          <div className="section-header">
            <h3 className="section-title">Modo de Preparo</h3>
            <button type="button" className="add-button" onClick={addPasso}>
              <Plus size={20} />
            </button>
          </div>

          {passos.map((passo, index) => (
            <div key={index} className="step-row">
              <div className="step-number">{index + 1}</div>
              <div className="step-inputs">
                <textarea
                  className="form-textarea"
                  placeholder="Descreva o passo..."
                  value={passo.texto}
                  onChange={(e) => updatePasso(index, 'texto', e.target.value)}
                  rows={2}
                />
                <input
                  type="number"
                  className="form-input small"
                  placeholder="Tempo (min)"
                  value={passo.tempo_minutos}
                  onChange={(e) => updatePasso(index, 'tempo_minutos', e.target.value)}
                />
              </div>
              {passos.length > 1 && (
                <button
                  type="button"
                  className="remove-button"
                  onClick={() => removePasso(index)}
                >
                  <X size={20} />
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="form-section">
          <h3 className="section-title">Observações</h3>
          <textarea
            className="form-textarea"
            placeholder="Dicas, sugestões ou informações adicionais..."
            value={formData.observacoes}
            onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })}
            rows={3}
          />
        </div>

        <button type="submit" className="submit-button" disabled={loading}>
          {loading ? 'Salvando...' : 'Salvar Alterações'}
        </button>
      </form>

      {showImagePicker && (
        <ImagePicker
          onSelect={handleImageSelect}
          currentImage={photoPreview}
          onClose={() => setShowImagePicker(false)}
        />
      )}
    </div>
  );
}

export default EditRecipe;
