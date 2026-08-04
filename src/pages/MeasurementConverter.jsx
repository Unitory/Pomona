import { useMemo, useState } from 'react';
import { Plus, X, Edit2, Check, ChevronLeft } from 'lucide-react';
import { useEquivalencias } from '../hooks/useEquivalencias';
import { useEquivalenciasCatalogo } from '../hooks/useEquivalenciasCatalogo';
import '../styles/MeasurementConverter.css';
import BottomNav from '../components/BottomNav';

function MeasurementConverter({ onNavigate }) {
  const { equivalencias, loading: loadingUser, addEquivalencia, updateEquivalencia, deleteEquivalencia } = useEquivalencias();
  const { catalogo, loading: loadingCatalogo } = useEquivalenciasCatalogo();
  const loading = loadingUser || loadingCatalogo;

  const [selectedIngredient, setSelectedIngredient] = useState('');
  const [inputValue, setInputValue] = useState('1');
  const [inputUnit, setInputUnit] = useState('cup');
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newIngredient, setNewIngredient] = useState({ nome: '', gramas: '' });
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');

  // Lista combinada: itens pessoais do usuário têm prioridade sobre o
  // catálogo pronto (caso o usuário tenha personalizado um valor). Itens
  // do catálogo que não foram personalizados aparecem como "somente leitura"
  // (sem id próprio) até o usuário editá-los, o que cria uma versão pessoal.
  const mergedEquivalencias = useMemo(() => {
    const userByName = new Map(equivalencias.map((eq) => [eq.nome_normalizado, eq]));
    const fromCatalog = catalogo.map((item) => {
      const userVersion = userByName.get(item.nome_normalizado);
      if (userVersion) return { ...userVersion, isCustom: true };
      return {
        id: null,
        nome_normalizado: item.nome_normalizado,
        gramas_por_xicara: item.gramas_por_xicara,
        isCustom: false,
      };
    });

    const catalogNames = new Set(catalogo.map((item) => item.nome_normalizado));
    const onlyUser = equivalencias
      .filter((eq) => !catalogNames.has(eq.nome_normalizado))
      .map((eq) => ({ ...eq, isCustom: true }));

    return [...fromCatalog, ...onlyUser].sort((a, b) =>
      a.nome_normalizado.localeCompare(b.nome_normalizado, 'pt-BR')
    );
  }, [catalogo, equivalencias]);

  const selectedEq = mergedEquivalencias.find(eq => eq.nome_normalizado === selectedIngredient);

  const convert = () => {
    if (!selectedEq) return {};
    const value = parseFloat(inputValue) || 0;
    const gramasXicara = selectedEq.gramas_por_xicara;

    if (inputUnit === 'cup') {
      return {
        grams: (gramasXicara * value).toFixed(1) + 'g',
        tbsp: (value * 16).toFixed(1) + ' colheres de sopa',
        tsp: (value * 48).toFixed(1) + ' colheres de chá',
      };
    } else if (inputUnit === 'tbsp') {
      return {
        grams: ((gramasXicara / 16) * value).toFixed(1) + 'g',
        cups: (value / 16).toFixed(2) + ' xícaras',
        tsp: (value * 3).toFixed(1) + ' colheres de chá',
      };
    } else {
      return {
        grams: ((gramasXicara / 48) * value).toFixed(1) + 'g',
        cups: (value / 48).toFixed(3) + ' xícaras',
        tbsp: (value / 3).toFixed(2) + ' colheres de sopa',
      };
    }
  };

  const result = convert();

  const handleAddEquivalencia = async () => {
    if (newIngredient.nome && newIngredient.gramas) {
      try {
        const data = await addEquivalencia(newIngredient.nome, newIngredient.gramas);
        setSelectedIngredient(data.nome_normalizado);
        setNewIngredient({ nome: '', gramas: '' });
        setIsAddingNew(false);
      } catch (err) {
        if (err.message.includes('duplicate')) {
          alert('Este ingrediente já existe!');
        } else {
          alert(`Erro ao adicionar: ${err.message}`);
        }
      }
    }
  };

  const handleUpdateEquivalencia = async (eq) => {
    if (!editValue) return;
    try {
      if (eq.isCustom) {
        // Já é um item pessoal do usuário: só atualiza o valor.
        await updateEquivalencia(eq.id, editValue);
      } else {
        // Item vindo do catálogo pronto: editar cria uma versão pessoal
        // (não altera o catálogo global, que é compartilhado).
        await addEquivalencia(eq.nome_normalizado, editValue);
      }
      setEditingId(null);
      setEditValue('');
    } catch (err) {
      alert(`Erro ao atualizar: ${err.message}`);
    }
  };

  const handleDeleteEquivalencia = async (id, nome) => {
    if (window.confirm(`Tem certeza que deseja remover "${nome}"?`)) {
      try {
        await deleteEquivalencia(id);
        if (selectedIngredient === nome) {
          setSelectedIngredient('');
        }
      } catch (err) {
        alert(`Erro ao deletar: ${err.message}`);
      }
    }
  };

  return (
    <div className="converter-screen">
      <div className="converter-header">
        <button className="back-button" onClick={() => onNavigate('profile')}>
          <ChevronLeft size={24} />
        </button>
        <h1 className="converter-header-title">Conversor de Medidas</h1>
        <div style={{ width: 40 }} />
      </div>

      <div className="converter-content">
        {loading ? (
          <p style={{ textAlign: 'center', color: 'var(--pomona-texto-muted-light)' }}>Carregando...</p>
        ) : (
          <>
            <div className="converter-card">
              <div className="form-group">
                <label className="form-label">Ingrediente</label>
                <select
                  className="form-select"
                  value={selectedIngredient}
                  onChange={(e) => setSelectedIngredient(e.target.value)}
                >
                  <option value="">Selecione um ingrediente...</option>
                  {mergedEquivalencias.map(eq => (
                    <option key={eq.nome_normalizado} value={eq.nome_normalizado}>
                      {eq.nome_normalizado.charAt(0).toUpperCase() + eq.nome_normalizado.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              {selectedEq && (
                <>
                  <div className="converter-input-group">
                    <div className="form-group" style={{ flex: 2 }}>
                      <label className="form-label">Quantidade</label>
                      <input
                        type="number"
                        step="0.25"
                        className="form-input"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                      />
                    </div>
                    <div className="form-group" style={{ flex: 1 }}>
                      <label className="form-label">Unidade</label>
                      <select
                        className="form-select"
                        value={inputUnit}
                        onChange={(e) => setInputUnit(e.target.value)}
                      >
                        <option value="cup">Xícara</option>
                        <option value="tbsp">C. Sopa</option>
                        <option value="tsp">C. Chá</option>
                      </select>
                    </div>
                  </div>

                  <div className="conversion-results">
                    <h3 className="results-title">Equivale a:</h3>
                    {Object.entries(result).map(([unit, value]) => (
                      <div key={unit} className="result-item">
                        <span className="result-label">
                          {unit === 'grams' ? 'Gramas' :
                            unit === 'cups' ? 'Xícaras' :
                            unit === 'tbsp' ? 'Colheres de sopa' :
                            'Colheres de chá'}:
                        </span>
                        <span className="result-value">{value}</span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            <button
              className="add-conversion-button"
              onClick={() => setIsAddingNew(!isAddingNew)}
            >
              <Plus size={20} />
              Adicionar Ingrediente
            </button>

            {isAddingNew && (
              <div className="new-conversion-card">
                <div className="new-conversion-header">
                  <h3 className="new-conversion-title">Novo Ingrediente</h3>
                  <button className="close-new-button" onClick={() => setIsAddingNew(false)}>
                    <X size={20} />
                  </button>
                </div>

                <div className="form-group">
                  <label className="form-label">Nome do Ingrediente</label>
                  <input
                    type="text"
                    className="form-input"
                    value={newIngredient.nome}
                    onChange={(e) => setNewIngredient({ ...newIngredient, nome: e.target.value })}
                    placeholder="Ex: Chocolate em pó"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">1 xícara = ? gramas</label>
                  <input
                    type="number"
                    step="0.1"
                    className="form-input"
                    value={newIngredient.gramas}
                    onChange={(e) => setNewIngredient({ ...newIngredient, gramas: e.target.value })}
                    placeholder="Ex: 100"
                  />
                </div>

                <button className="save-conversion-button" onClick={handleAddEquivalencia}>
                  Salvar
                </button>
              </div>
            )}

            <div className="conversion-table-section">
              <h3 className="table-title">Tabela de Equivalências</h3>
              <p style={{ fontSize: '13px', color: 'var(--pomona-texto-muted-light)', marginTop: '-8px', marginBottom: '12px' }}>
                Lista pronta com os ingredientes mais comuns. Edite um valor pra criar sua versão personalizada.
              </p>
              <div className="conversion-table">
                {mergedEquivalencias.map((eq) => (
                  <div key={eq.nome_normalizado} className="table-row">
                    <span className="table-ingredient">
                      {eq.nome_normalizado.charAt(0).toUpperCase() + eq.nome_normalizado.slice(1)}
                      {!eq.isCustom && (
                        <span style={{ fontSize: '11px', color: 'var(--pomona-texto-muted-light)', marginLeft: '6px' }}>
                          (padrão)
                        </span>
                      )}
                    </span>
                    {editingId === eq.nome_normalizado ? (
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <input
                          type="number"
                          step="0.1"
                          className="form-input small"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          style={{ width: '80px', padding: '4px 8px' }}
                        />
                        <button
                          onClick={() => handleUpdateEquivalencia(eq)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: 'var(--pomona-terracota)',
                            cursor: 'pointer',
                            padding: 0,
                          }}
                        >
                          <Check size={18} />
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: 'var(--pomona-texto-muted-light)',
                            cursor: 'pointer',
                            padding: 0,
                          }}
                        >
                          <X size={18} />
                        </button>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                        <span className="table-value">1 xíc = {eq.gramas_por_xicara}g</span>
                        <button
                          onClick={() => {
                            setEditingId(eq.nome_normalizado);
                            setEditValue(eq.gramas_por_xicara);
                          }}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: 'var(--pomona-texto-muted)',
                            cursor: 'pointer',
                            padding: 0,
                          }}
                        >
                          <Edit2 size={16} />
                        </button>
                        {eq.isCustom && (
                          <button
                            onClick={() => handleDeleteEquivalencia(eq.id, eq.nome_normalizado)}
                            style={{
                              background: 'none',
                              border: 'none',
                              color: '#DC2626',
                              cursor: 'pointer',
                              padding: 0,
                            }}
                          >
                            <X size={16} />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      <BottomNav currentTab="converter" onNavigate={onNavigate} />
    </div>
  );
}

export default MeasurementConverter;
