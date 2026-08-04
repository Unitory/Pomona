import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import BottomNav from '../components/BottomNav';
import '../styles/Calculator.css';

const INGREDIENTS = [
  { id: 'farinha', name: 'Farinha de trigo', conversions: { 'xícara': 120, 'colher de sopa': 7.5, 'colher de chá': 2.5 } },
  { id: 'açúcar', name: 'Açúcar', conversions: { 'xícara': 180, 'colher de sopa': 12, 'colher de chá': 4 } },
  { id: 'manteiga', name: 'Manteiga', conversions: { 'xícara': 200, 'colher de sopa': 15, 'colher de chá': 5 } },
  { id: 'leite', name: 'Leite', conversions: { 'xícara': 240, 'colher de sopa': 15, 'colher de chá': 5 } },
  { id: 'óleo', name: 'Óleo', conversions: { 'xícara': 240, 'colher de sopa': 15, 'colher de chá': 5 } },
  { id: 'água', name: 'Água', conversions: { 'xícara': 240, 'colher de sopa': 15, 'colher de chá': 5 } },
  { id: 'mel', name: 'Mel', conversions: { 'xícara': 300, 'colher de sopa': 20, 'colher de chá': 7 } },
  { id: 'arroz', name: 'Arroz', conversions: { 'xícara': 200, 'colher de sopa': 12 } },
  { id: 'aveia', name: 'Aveia', conversions: { 'xícara': 80, 'colher de sopa': 5 } },
  { id: 'cacau', name: 'Cacau em pó', conversions: { 'xícara': 90, 'colher de sopa': 6 } },
  { id: 'amido', name: 'Amido de milho', conversions: { 'xícara': 150, 'colher de sopa': 9 } },
];

function Calculator({ onNavigate }) {
  const [selectedIngredient, setSelectedIngredient] = useState('');
  const [amount, setAmount] = useState('');
  const [fromUnit, setFromUnit] = useState('');
  const [toUnit, setToUnit] = useState('');
  const [result, setResult] = useState(null);

  const handleNumberClick = (num) => {
    setAmount(prev => prev + num);
    setResult(null);
  };

  const handleDotClick = () => {
    if (!amount.includes('.')) {
      setAmount(prev => (prev || '0') + '.');
    }
  };

  const handleBackspace = () => {
    setAmount(prev => prev.slice(0, -1));
    setResult(null);
  };

  const handleClear = () => {
    setAmount('');
    setSelectedIngredient('');
    setFromUnit('');
    setToUnit('');
    setResult(null);
  };

  const handleConvert = () => {
    if (!amount || !selectedIngredient || !fromUnit || !toUnit) {
      return;
    }

    const value = parseFloat(amount);
    const ingredient = INGREDIENTS.find(i => i.id === selectedIngredient);

    if (!ingredient) return;

    const isLiquid = ['leite', 'óleo', 'água'].includes(ingredient.id);
    const targetUnitType = isLiquid ? 'ml' : 'g';

    let resultValue;
    let resultUnit;

    // De medida caseira para gramas/ml
    if (fromUnit !== 'gramas' && toUnit === 'gramas') {
      const gramsPerUnit = ingredient.conversions[fromUnit];
      if (gramsPerUnit) {
        resultValue = value * gramsPerUnit;
        resultUnit = targetUnitType;
      }
    }
    // De gramas/ml para medida caseira
    else if (fromUnit === 'gramas' && toUnit !== 'gramas') {
      const gramsPerUnit = ingredient.conversions[toUnit];
      if (gramsPerUnit) {
        resultValue = value / gramsPerUnit;
        resultUnit = toUnit;
      }
    }
    // Entre medidas caseiras
    else if (fromUnit !== 'gramas' && toUnit !== 'gramas') {
      const gramsPerFromUnit = ingredient.conversions[fromUnit];
      const gramsPerToUnit = ingredient.conversions[toUnit];
      if (gramsPerFromUnit && gramsPerToUnit) {
        const inGrams = value * gramsPerFromUnit;
        resultValue = inGrams / gramsPerToUnit;
        resultUnit = toUnit;
      }
    }

    if (resultValue !== undefined) {
      setResult({
        value: resultValue.toFixed(2).replace('.', ','),
        unit: resultUnit
      });
    }
  };

  const availableUnits = selectedIngredient
    ? ['gramas', ...Object.keys(INGREDIENTS.find(i => i.id === selectedIngredient)?.conversions || {})]
    : [];

  return (
    <div className="calculator-screen">
      <div className="calculator-header">
        <h1 className="calculator-title">Conversor de Medidas</h1>
        <p className="calculator-subtitle">Converta medidas de ingredientes facilmente</p>
      </div>

      <div className="calculator-content">
        {/* Passo 1: Ingrediente */}
        <div className="converter-step">
          <div className="step-number">1</div>
          <div className="step-content">
            <label className="step-label">Selecione um ingrediente</label>
            <select
              className="step-select"
              value={selectedIngredient}
              onChange={(e) => {
                setSelectedIngredient(e.target.value);
                setFromUnit('');
                setToUnit('');
                setResult(null);
              }}
            >
              <option value="">Escolha o ingrediente...</option>
              {INGREDIENTS.map(ing => (
                <option key={ing.id} value={ing.id}>{ing.name}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Passo 2: Quantidade e medida */}
        {selectedIngredient && (
          <div className="converter-step">
            <div className="step-number">2</div>
            <div className="step-content">
              <label className="step-label">Adicione a quantidade e medida</label>
              <div className="step-input-row">
                <input
                  type="text"
                  className="step-input"
                  value={amount}
                  onChange={(e) => {
                    const value = e.target.value.replace(/[^0-9.,]/g, '').replace(',', '.');
                    setAmount(value);
                    setResult(null);
                  }}
                  placeholder="Digite a quantidade"
                  inputMode="decimal"
                />
                <select
                  className="step-select-inline"
                  value={fromUnit}
                  onChange={(e) => {
                    setFromUnit(e.target.value);
                    setResult(null);
                  }}
                >
                  <option value="">Selecione a medida</option>
                  {availableUnits.map(unit => (
                    <option key={unit} value={unit}>{unit}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Passo 3: Converter para */}
        {selectedIngredient && fromUnit && (
          <div className="converter-step">
            <div className="step-number">3</div>
            <div className="step-content">
              <label className="step-label">Para qual medida você deseja converter?</label>
              <select
                className="step-select"
                value={toUnit}
                onChange={(e) => {
                  setToUnit(e.target.value);
                  setResult(null);
                }}
              >
                <option value="">Selecione a medida</option>
                {availableUnits.filter(u => u !== fromUnit).map(unit => (
                  <option key={unit} value={unit}>{unit}</option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* Resultado */}
        {result && (
          <div className="converter-result">
            <div className="result-label">Resultado</div>
            <div className="result-value">
              {amount.replace('.', ',')} {fromUnit} = <strong>{result.value} {result.unit}</strong>
            </div>
          </div>
        )}

        {/* Teclado Numérico */}
        <div className="calculator-numpad">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
            <button
              key={num}
              className="numpad-btn"
              onClick={() => handleNumberClick(num.toString())}
            >
              {num}
            </button>
          ))}
          <button className="numpad-btn" onClick={handleDotClick}>,</button>
          <button className="numpad-btn" onClick={() => handleNumberClick('0')}>0</button>
          <button className="numpad-btn" onClick={handleBackspace}>←</button>
        </div>

        {/* Botões de ação */}
        <div className="converter-actions">
          <button className="action-btn action-clear" onClick={handleClear}>
            Limpar
          </button>
          <button
            className="action-btn action-convert"
            onClick={handleConvert}
            disabled={!amount || !fromUnit || !toUnit}
          >
            Converter
          </button>
        </div>
      </div>

      <BottomNav currentTab="calculator" onNavigate={onNavigate} />
    </div>
  );
}

export default Calculator;
