import { useState } from 'react';
import BottomNav from '../components/BottomNav';
import '../styles/Calculator.css';

// Cada ingrediente tem uma unidade-base (gramas para sólidos, ml para
// líquidos) e fatores de conversão das medidas caseiras para essa base.
// Líquidos também ganham "litro" como unidade extra (1 litro = 1000 ml).
const INGREDIENTS = [
  { id: 'farinha', name: 'Farinha de trigo', baseUnit: 'gramas', factors: { 'xícara': 120, 'colher de sopa': 7.5, 'colher de chá': 2.5 } },
  { id: 'açúcar', name: 'Açúcar', baseUnit: 'gramas', factors: { 'xícara': 180, 'colher de sopa': 12, 'colher de chá': 4 } },
  { id: 'manteiga', name: 'Manteiga', baseUnit: 'gramas', factors: { 'xícara': 200, 'colher de sopa': 15, 'colher de chá': 5 } },
  { id: 'leite', name: 'Leite', baseUnit: 'ml', factors: { 'xícara': 240, 'colher de sopa': 15, 'colher de chá': 5, 'litro': 1000 } },
  { id: 'óleo', name: 'Óleo', baseUnit: 'ml', factors: { 'xícara': 240, 'colher de sopa': 15, 'colher de chá': 5, 'litro': 1000 } },
  { id: 'água', name: 'Água', baseUnit: 'ml', factors: { 'xícara': 240, 'colher de sopa': 15, 'colher de chá': 5, 'litro': 1000 } },
  { id: 'mel', name: 'Mel', baseUnit: 'gramas', factors: { 'xícara': 300, 'colher de sopa': 20, 'colher de chá': 7 } },
  { id: 'arroz', name: 'Arroz', baseUnit: 'gramas', factors: { 'xícara': 200, 'colher de sopa': 12 } },
  { id: 'aveia', name: 'Aveia', baseUnit: 'gramas', factors: { 'xícara': 80, 'colher de sopa': 5 } },
  { id: 'cacau', name: 'Cacau em pó', baseUnit: 'gramas', factors: { 'xícara': 90, 'colher de sopa': 6 } },
  { id: 'amido', name: 'Amido de milho', baseUnit: 'gramas', factors: { 'xícara': 150, 'colher de sopa': 9 } },
];

function Calculator({ onNavigate }) {
  const [selectedIngredient, setSelectedIngredient] = useState('');
  const [amount, setAmount] = useState('');
  const [fromUnit, setFromUnit] = useState('');
  const [toUnit, setToUnit] = useState('');
  const [result, setResult] = useState(null);

  const ingredient = INGREDIENTS.find((i) => i.id === selectedIngredient);

  // Fator de conversão de uma unidade para a unidade-base do ingrediente
  // (1 para a própria unidade-base, ou o valor de "factors" para as demais).
  const factorFor = (ing, unit) => (unit === ing.baseUnit ? 1 : ing.factors[unit]);

  const availableUnits = ingredient
    ? [ingredient.baseUnit, ...Object.keys(ingredient.factors)]
    : [];

  const handleClear = () => {
    setAmount('');
    setSelectedIngredient('');
    setFromUnit('');
    setToUnit('');
    setResult(null);
  };

  const handleConvert = () => {
    if (!amount || !ingredient || !fromUnit || !toUnit) return;

    const value = parseFloat(amount);
    const fromFactor = factorFor(ingredient, fromUnit);
    const toFactor = factorFor(ingredient, toUnit);

    if (!fromFactor || !toFactor) return;

    const inBase = value * fromFactor;
    const resultValue = inBase / toFactor;

    setResult({
      value: resultValue.toFixed(2).replace('.', ','),
      unit: toUnit,
    });
  };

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
            <div className="converter-result-label">Resultado</div>
            <div className="converter-result-value">
              {amount.replace('.', ',')} {fromUnit} = <strong>{result.value} {result.unit}</strong>
            </div>
          </div>
        )}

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
