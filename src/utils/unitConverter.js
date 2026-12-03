// Tabela de conversão de unidades culinárias
// Referência: medidas brasileiras padrão

const CONVERSIONS = {
  // Farinha de trigo
  'farinha': {
    'xícara': 120, // gramas
    'colher de sopa': 7.5,
    'colher de chá': 2.5,
  },
  // Açúcar
  'açúcar': {
    'xícara': 180,
    'colher de sopa': 12,
    'colher de chá': 4,
  },
  'açucar': { // sem acento
    'xícara': 180,
    'colher de sopa': 12,
    'colher de chá': 4,
  },
  // Manteiga
  'manteiga': {
    'xícara': 200,
    'colher de sopa': 15,
    'colher de chá': 5,
  },
  // Leite
  'leite': {
    'xícara': 240, // ml
    'colher de sopa': 15,
    'colher de chá': 5,
  },
  // Óleo
  'óleo': {
    'xícara': 240,
    'colher de sopa': 15,
    'colher de chá': 5,
  },
  'oleo': {
    'xícara': 240,
    'colher de sopa': 15,
    'colher de chá': 5,
  },
  // Água
  'água': {
    'xícara': 240,
    'colher de sopa': 15,
    'colher de chá': 5,
  },
  'agua': {
    'xícara': 240,
    'colher de sopa': 15,
    'colher de chá': 5,
  },
  // Mel
  'mel': {
    'xícara': 300,
    'colher de sopa': 20,
    'colher de chá': 7,
  },
  // Arroz
  'arroz': {
    'xícara': 200,
    'colher de sopa': 12,
  },
  // Aveia
  'aveia': {
    'xícara': 80,
    'colher de sopa': 5,
  },
  // Cacau/Chocolate em pó
  'cacau': {
    'xícara': 90,
    'colher de sopa': 6,
  },
  'chocolate em pó': {
    'xícara': 90,
    'colher de sopa': 6,
  },
  'chocolate em po': {
    'xícara': 90,
    'colher de sopa': 6,
  },
  // Amido de milho/Maisena
  'amido': {
    'xícara': 150,
    'colher de sopa': 9,
  },
  'maisena': {
    'xícara': 150,
    'colher de sopa': 9,
  },
  'maizena': {
    'xícara': 150,
    'colher de sopa': 9,
  },
};

// Função para encontrar a conversão mais adequada
function findConversion(ingredientName) {
  const lower = ingredientName.toLowerCase().trim();

  // Busca exata
  if (CONVERSIONS[lower]) {
    return CONVERSIONS[lower];
  }

  // Busca parcial (se o nome do ingrediente contém a palavra-chave)
  for (const [key, value] of Object.entries(CONVERSIONS)) {
    if (lower.includes(key) || key.includes(lower)) {
      return value;
    }
  }

  return null;
}

// Converter de xícara/colher para gramas/ml
export function convertToGrams(quantidade, unidade, ingredientName) {
  const conversion = findConversion(ingredientName);

  if (!conversion) {
    return null; // Não tem conversão disponível
  }

  const unidadeLower = unidade.toLowerCase();

  if (conversion[unidadeLower]) {
    return {
      quantidade: quantidade * conversion[unidadeLower],
      unidade: ingredientName.toLowerCase().includes('água') ||
               ingredientName.toLowerCase().includes('agua') ||
               ingredientName.toLowerCase().includes('leite') ||
               ingredientName.toLowerCase().includes('óleo') ||
               ingredientName.toLowerCase().includes('oleo')
        ? 'ml'
        : 'g'
    };
  }

  return null;
}

// Converter de gramas/ml para xícara/colher
export function convertFromGrams(quantidade, unidade, ingredientName, targetUnit) {
  const conversion = findConversion(ingredientName);

  if (!conversion) {
    return null;
  }

  const unidadeLower = targetUnit.toLowerCase();

  if (conversion[unidadeLower]) {
    return {
      quantidade: quantidade / conversion[unidadeLower],
      unidade: targetUnit
    };
  }

  return null;
}

// Verificar se um ingrediente tem conversão disponível
export function hasConversion(ingredientName) {
  return findConversion(ingredientName) !== null;
}

// Converter ingrediente automaticamente baseado na preferência do usuário
export function convertIngredient(ingrediente, useGrams) {
  const { quantidade, unidade, nome } = ingrediente;

  if (!hasConversion(nome)) {
    return ingrediente; // Retorna sem alteração se não tem conversão
  }

  // Unidades volumétricas que podem ser convertidas
  const volumetricUnits = ['xícara', 'xicara', 'colher de sopa', 'colher de chá'];
  const weightUnits = ['g', 'grama', 'gramas', 'ml', 'mililitro', 'mililitros'];

  const isVolumetric = volumetricUnits.some(u => unidade.toLowerCase().includes(u));
  const isWeight = weightUnits.some(u => unidade.toLowerCase().includes(u));

  if (useGrams && isVolumetric) {
    // Converter para gramas/ml
    const converted = convertToGrams(quantidade, unidade, nome);
    if (converted) {
      return {
        ...ingrediente,
        quantidade: converted.quantidade,
        unidade: converted.unidade,
        unidadeOriginal: unidade,
        quantidadeOriginal: quantidade
      };
    }
  } else if (!useGrams && isWeight) {
    // Converter de volta para xícara (preferencial)
    const converted = convertFromGrams(quantidade, unidade, nome, 'xícara');
    if (converted) {
      return {
        ...ingrediente,
        quantidade: converted.quantidade,
        unidade: converted.unidade,
        unidadeOriginal: unidade,
        quantidadeOriginal: quantidade
      };
    }
  }

  return ingrediente;
}

const FRACTIONS = [
  { decimal: 0.125, display: '⅛' },
  { decimal: 0.25,  display: '¼' },
  { decimal: 1/3,   display: '⅓' },
  { decimal: 0.5,   display: '½' },
  { decimal: 2/3,   display: '⅔' },
  { decimal: 0.75,  display: '¾' },
];

export function formatQuantity(value) {
  if (value == null || value === 0) return '';
  const whole = Math.floor(value);
  const frac = value - whole;

  if (frac < 0.05) return whole.toString();

  const match = FRACTIONS.find(f => Math.abs(frac - f.decimal) < 0.05);
  if (match) {
    return whole > 0 ? `${whole} ${match.display}` : match.display;
  }

  return value % 1 === 0 ? value.toFixed(0) : value.toFixed(1);
}
