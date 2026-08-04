import { useRef, useState } from 'react';
import { ChevronLeft, Camera, Upload, Loader2, Plus, X, AlertCircle, Image as ImageIcon } from 'lucide-react';
import { useRecipes } from '../hooks/useRecipes';
import { useCategories, useOccasions } from '../hooks/useCategories';
import { useStorage } from '../hooks/useStorage';
import { supabase } from '../lib/supabase';
import IngredientAutocomplete from '../components/IngredientAutocomplete';
import ImagePicker from '../components/ImagePicker';
import '../styles/AddByPhoto.css';
import '../styles/AddRecipeManual.css';

const EMPTY_FORM = {
  titulo: '',
  categoria_id: '',
  ocasiao_id: '',
  tempo_minutos: '',
  rendimento_base: '',
  rendimento_unidade: 'porções',
  observacoes: '',
};

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function AddByPhoto({ onNavigate }) {
  const { createRecipe } = useRecipes();
  const { categories } = useCategories();
  const { occasions } = useOccasions();
  const { uploadRecipePhoto } = useStorage();

  const cameraInputRef = useRef(null);
  const galleryInputRef = useRef(null);

  const [isProcessing, setIsProcessing] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [showImagePicker, setShowImagePicker] = useState(false);

  const [photoFiles, setPhotoFiles] = useState([]);
  const [photoPreviews, setPhotoPreviews] = useState([]);
  const [selectedPhotoForRecipe, setSelectedPhotoForRecipe] = useState(0); // Índice da foto principal

  const [formData, setFormData] = useState(EMPTY_FORM);
  const [ingredientes, setIngredientes] = useState([
    { quantidade: '', unidade: 'unidade', nome: '' },
  ]);
  const [passos, setPassos] = useState([{ texto: '', tempo_minutos: '' }]);

  const resetReviewState = () => {
    setFormData(EMPTY_FORM);
    setIngredientes([{ quantidade: '', unidade: 'unidade', nome: '' }]);
    setPassos([{ texto: '', tempo_minutos: '' }]);
  };

  const handleFileSelected = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';
    if (files.length === 0) return;

    // Limitar a 5 imagens
    const filesToAdd = files.slice(0, 5);
    const excedente = files.length - filesToAdd.length;

    setError(
      excedente > 0
        ? `Você selecionou ${files.length} fotos, mas o limite é 5. As últimas ${excedente} foram ignoradas.`
        : ''
    );
    setIsProcessing(true);

    try {
      // Converter todas as imagens para base64
      const previews = await Promise.all(filesToAdd.map(file => fileToBase64(file)));

      setPhotoFiles(filesToAdd);
      setPhotoPreviews(previews);

      // Enviar todas as imagens para a API do Gemini
      const { data, error: fnError } = await supabase.functions.invoke('transcribe-recipe', {
        body: {
          images: previews.map((preview, idx) => ({
            image: preview,
            mediaType: filesToAdd[idx].type || 'image/jpeg'
          }))
        },
      });

      if (fnError) {
        // O supabase-js só dá uma mensagem genérica ("non-2xx status code").
        // O motivo real vem no corpo da resposta, em fnError.context.
        let detailedMessage = fnError.message;
        try {
          const body = await fnError.context?.json();
          if (body?.error) detailedMessage = body.error;
        } catch {
          // resposta não era JSON, mantém a mensagem genérica
        }
        throw new Error(detailedMessage);
      }
      if (data?.error) throw new Error(data.error);

      const receita = data?.receita || {};

      setFormData({
        titulo: receita.titulo || '',
        categoria_id: '',
        ocasiao_id: '',
        tempo_minutos: receita.tempo_minutos ?? '',
        rendimento_base: receita.rendimento_base ?? '',
        rendimento_unidade: receita.rendimento_unidade || 'porções',
        observacoes: receita.observacoes || '',
      });

      setIngredientes(
        Array.isArray(receita.ingredientes) && receita.ingredientes.length > 0
          ? receita.ingredientes.map((ing) => ({
              quantidade: ing.quantidade ?? '',
              unidade: ing.unidade || 'unidade',
              nome: ing.nome || '',
            }))
          : [{ quantidade: '', unidade: 'unidade', nome: '' }]
      );

      setPassos(
        Array.isArray(receita.passos) && receita.passos.length > 0
          ? receita.passos.map((p) => ({
              texto: p.texto || '',
              tempo_minutos: p.tempo_minutos ?? '',
            }))
          : [{ texto: '', tempo_minutos: '' }]
      );

      setShowReview(true);
    } catch (err) {
      console.error('Erro ao transcrever receita:', err);
      setError(
        err.message ||
          'Não foi possível ler a receita nessa foto. Tente uma foto mais nítida ou preencha manualmente.'
      );
      resetReviewState();
      setShowReview(true);
    } finally {
      setIsProcessing(false);
    }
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

  const handleImageSelect = (imageUrl) => {
    // Adicionar URL selecionada como foto principal
    setPhotoPreviews([imageUrl]);
    setPhotoFiles([]);
    setSelectedPhotoForRecipe(0);
    setFormData({ ...formData, foto_url: imageUrl });
  };

  const removePhoto = (index) => {
    setPhotoFiles(photoFiles.filter((_, i) => i !== index));
    setPhotoPreviews(photoPreviews.filter((_, i) => i !== index));
    if (selectedPhotoForRecipe === index) {
      setSelectedPhotoForRecipe(0);
    } else if (selectedPhotoForRecipe > index) {
      setSelectedPhotoForRecipe(selectedPhotoForRecipe - 1);
    }
  };

  const handleSave = async () => {
    if (!formData.titulo.trim()) {
      setError('Dê um nome para a receita antes de salvar.');
      return;
    }

    setSaving(true);
    setError('');

    try {
      let foto_url = formData.foto_url || null;

      // Upload da foto principal selecionada
      if (photoFiles.length > 0 && photoFiles[selectedPhotoForRecipe]) {
        foto_url = await uploadRecipePhoto(photoFiles[selectedPhotoForRecipe]);
      }

      const recipeData = {
        ...formData,
        tempo_minutos: parseInt(formData.tempo_minutos) || 0,
        rendimento_base: parseFloat(formData.rendimento_base) || 1,
        categoria_id: parseInt(formData.categoria_id) || null,
        ocasiao_id: formData.ocasiao_id ? parseInt(formData.ocasiao_id) : null,
        foto_url,
        ingredientes: ingredientes
          .filter((ing) => ing.nome.trim())
          .map((ing) => ({
            quantidade: parseFloat(ing.quantidade) || 0,
            unidade: ing.unidade,
            nome: ing.nome,
          })),
        passos: passos
          .filter((p) => p.texto.trim())
          .map((p) => ({
            texto: p.texto,
            tempo_minutos: p.tempo_minutos ? parseInt(p.tempo_minutos) : null,
          })),
      };

      await createRecipe(recipeData);
      onNavigate('recipeList');
    } catch (err) {
      console.error('Erro ao salvar receita:', err);
      setError(`Erro ao salvar receita: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  if (showReview) {
    return (
      <div className="add-by-photo-screen">
        <div className="add-by-photo-header">
          <button
            className="back-button"
            onClick={() => {
              setShowReview(false);
              setError('');
              resetReviewState();
            }}
          >
            <ChevronLeft size={24} />
          </button>
          <h2 className="add-by-photo-title">Revisar Receita</h2>
          <div style={{ width: 24 }} />
        </div>

        <div className="review-content">
          <div className="review-form">
            {error && (
              <div className="form-error">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            <div className="form-section">
              {photoPreviews.length > 0 && (
                <div style={{ marginBottom: '16px' }}>
                  <label className="form-label">Fotos da Receita ({photoPreviews.length}/5)</label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '12px', marginBottom: '12px' }}>
                    {photoPreviews.map((preview, index) => (
                      <div
                        key={index}
                        style={{
                          position: 'relative',
                          aspectRatio: '1',
                          borderRadius: '12px',
                          overflow: 'hidden',
                          border: selectedPhotoForRecipe === index ? '3px solid var(--pomona-terracota)' : '2px solid #e5e7eb',
                          cursor: 'pointer'
                        }}
                        onClick={() => setSelectedPhotoForRecipe(index)}
                      >
                        <img
                          src={preview}
                          alt={`Foto ${index + 1}`}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removePhoto(index);
                          }}
                          style={{
                            position: 'absolute',
                            top: '4px',
                            right: '4px',
                            background: 'rgba(0,0,0,0.6)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '50%',
                            width: '24px',
                            height: '24px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            padding: 0
                          }}
                        >
                          <X size={16} />
                        </button>
                        {selectedPhotoForRecipe === index && (
                          <div
                            style={{
                              position: 'absolute',
                              bottom: 0,
                              left: 0,
                              right: 0,
                              background: 'var(--pomona-terracota)',
                              color: 'white',
                              padding: '4px 8px',
                              fontSize: '11px',
                              fontWeight: '600',
                              textAlign: 'center'
                            }}
                          >
                            Foto Principal
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                  <p style={{ fontSize: '13px', color: '#6b7280', margin: '0 0 12px 0' }}>
                    Clique em uma foto para defini-la como principal
                  </p>
                </div>
              )}
              <button
                type="button"
                className="image-search-button"
                onClick={() => setShowImagePicker(true)}
                style={{ width: '100%', height: 'auto', padding: '12px' }}
              >
                <ImageIcon size={20} />
                <span>Buscar Imagem do Banco</span>
              </button>
            </div>

            <div className="form-group">
              <label className="form-label">Nome da Receita *</label>
              <input
                type="text"
                className="form-input"
                value={formData.titulo}
                onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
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
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.nome}
                    </option>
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
                  {occasions.map((occ) => (
                    <option key={occ.id} value={occ.id}>
                      {occ.nome}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Tempo (min)</label>
                <input
                  type="number"
                  className="form-input"
                  value={formData.tempo_minutos}
                  onChange={(e) => setFormData({ ...formData, tempo_minutos: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Rendimento</label>
                <input
                  type="number"
                  step="0.5"
                  className="form-input"
                  value={formData.rendimento_base}
                  onChange={(e) => setFormData({ ...formData, rendimento_base: e.target.value })}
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

            <div className="form-group">
              <label className="form-label">Observações</label>
              <textarea
                className="form-textarea"
                placeholder="Dicas, sugestões ou informações adicionais..."
                value={formData.observacoes}
                onChange={(e) => setFormData({ ...formData, observacoes: e.target.value })}
                rows={3}
              />
            </div>

            <button className="save-button" onClick={handleSave} disabled={saving}>
              {saving ? 'Salvando...' : 'Salvar Receita'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (isProcessing) {
    return (
      <div className="add-by-photo-screen">
        <div className="processing-screen">
          <Loader2 size={64} className="spinner" />
          <p className="processing-text">Transcrevendo receita...</p>
          <p className="processing-subtext">Isso pode levar alguns segundos</p>
        </div>
      </div>
    );
  }

  return (
    <div className="add-by-photo-screen">
      <div className="add-by-photo-header">
        <button className="back-button" onClick={() => onNavigate('addRecipe')}>
          <ChevronLeft size={24} />
        </button>
        <h2 className="add-by-photo-title">Adicionar por Foto</h2>
        <div style={{ width: 24 }} />
      </div>

      <div className="add-by-photo-content">
        <div className="upload-area">
          <Camera size={64} strokeWidth={1.5} />
          <h3 className="upload-title">Tire ou envie fotos da receita</h3>
          <p className="upload-description">
            Envie até 5 fotos: ingredientes, modo de preparo, etc.
          </p>

          {error && (
            <div className="form-error" style={{ marginBottom: 16, textAlign: 'left' }}>
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <div className="upload-buttons">
            <button className="upload-button primary" onClick={() => cameraInputRef.current?.click()}>
              <Camera size={20} />
              Tirar Fotos
            </button>
            <button className="upload-button" onClick={() => galleryInputRef.current?.click()}>
              <Upload size={20} />
              Escolher da Galeria
            </button>
          </div>

          <p style={{ fontSize: '13px', color: '#6b7280', marginTop: '16px', textAlign: 'center' }}>
            💡 Dica: Envie várias fotos para uma transcrição mais completa!
          </p>

          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            multiple
            style={{ display: 'none' }}
            onChange={handleFileSelected}
          />
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            multiple
            style={{ display: 'none' }}
            onChange={handleFileSelected}
          />
        </div>
      </div>

      {showImagePicker && (
        <ImagePicker
          onSelect={handleImageSelect}
          currentImage={photoPreviews[0] || ''}
          onClose={() => setShowImagePicker(false)}
        />
      )}
    </div>
  );
}

export default AddByPhoto;
