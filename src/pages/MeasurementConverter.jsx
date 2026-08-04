import { useState } from 'react';
import { Plus, X, Edit2, Check } from 'lucide-react';
import { useEquivalencias } from '../hooks/useEquivalencias';
import '../styles/MeasurementConverter.css';
import BottomNav from '../components/BottomNav';

function MeasurementConverter({ onNavigate }) {
  const { equivalencias, loading, addEquivalencia, updateEquivalencia, deleteEquivalencia } = useEquivalencias();

  const [selectedIngredient, setSelectedIngredient] = useState('');
  const [inputValue, setInputValue] = useState('1');
  const [inputUnit, setInputUnit] = useState('cup');
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [newIngredient, setNewIngredient] = useState({ nome: '', gramas: '' });
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');

  const selectedEq = equivalencias.find(eq => eq.nome_normalizado === selectedIngredient);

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

  const handleUpdateEquivalencia = async (id) => {
    if (editValue) {
      try {
        await updateEquivalencia(id, editValue);
        setEditingId(null);
        setEditValue('');
      } catch (err) {
        alert(`Erro ao atualizar: ${err.message}`);
      }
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
      <div className="converter-content">
        <h2 className="converter-title">Conversor de Medidas</h2>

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
                  {equivalencias.map(eq => (
                    <option key={eq.id} value={eq.nome_normalizado}>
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
              <div className="conversion-table">
                {equivalencias.map((eq) => (
                  <div key={eq.id} className="table-row">
                    <span className="table-ingredient">
                      {eq.nome_normalizado.charAt(0).toUpperCase() + eq.nome_normalizado.slice(1)}
                    </span>
                    {editingId === eq.id ? (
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
                          onClick={() => handleUpdateEquivalencia(eq.id)}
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
                            setEditingId(eq.id);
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
