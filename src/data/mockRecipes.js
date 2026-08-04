export const mockRecipes = [
  {
    id: 1,
    title: "Bolo de Cenoura com Cobertura",
    category: "Bolos e Tortas",
    occasion: ["Festa de Aniversário", "Lanche da Tarde"],
    time: 50,
    servings: 12,
    isFavorite: true,
    isSeasonal: false,
    image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&h=300&fit=crop",
    ingredients: [
      { name: "cenoura média", quantity: 3, unit: "unidade", gramsEquivalent: null },
      { name: "óleo", quantity: 0.5, unit: "xícara", gramsEquivalent: 120 },
      { name: "açúcar", quantity: 2, unit: "xícaras", gramsEquivalent: 400 },
      { name: "ovos", quantity: 3, unit: "unidade", gramsEquivalent: null },
      { name: "farinha de trigo", quantity: 2.5, unit: "xícaras", gramsEquivalent: 375 },
      { name: "fermento em pó", quantity: 1, unit: "colher de sopa", gramsEquivalent: 15 }
    ],
    cobertura: [
      { name: "chocolate em pó", quantity: 4, unit: "colheres de sopa", gramsEquivalent: 40 },
      { name: "açúcar", quantity: 3, unit: "colheres de sopa", gramsEquivalent: 45 },
      { name: "manteiga", quantity: 1, unit: "colher de sopa", gramsEquivalent: 15 },
      { name: "leite", quantity: 3, unit: "colheres de sopa", gramsEquivalent: 45 }
    ],
    steps: [
      { text: "Bata no liquidificador a cenoura, o óleo, os ovos e o açúcar.", time: null },
      { text: "Despeje a mistura em uma tigela e adicione a farinha de trigo aos poucos, mexendo bem.", time: null },
      { text: "Por último, adicione o fermento e misture delicadamente.", time: null },
      { text: "Despeje em uma forma untada e enfarinhada.", time: null },
      { text: "Asse em forno preaquecido a 180°C por aproximadamente 40 minutos.", time: 40 },
      { text: "Enquanto assa, prepare a cobertura: em uma panela, misture todos os ingredientes da cobertura e leve ao fogo até ferver.", time: 5 },
      { text: "Despeje a cobertura quente sobre o bolo ainda morno.", time: null }
    ],
    notes: "Teste o bolo com um palito antes de retirar do forno. Se sair limpo, está pronto!"
  },
  {
    id: 2,
    title: "Coxinha de Frango",
    category: "Salgados",
    occasion: ["Festa de Aniversário", "Lanche da Tarde"],
    time: 90,
    servings: 30,
    isFavorite: true,
    isSeasonal: false,
    image: "https://images.unsplash.com/photo-1618449840665-9ed506d73a34?w=400&h=300&fit=crop",
    ingredients: [
      { name: "peito de frango", quantity: 500, unit: "gramas", gramsEquivalent: 500 },
      { name: "batata", quantity: 4, unit: "unidade", gramsEquivalent: null },
      { name: "caldo de galinha", quantity: 2, unit: "xícaras", gramsEquivalent: 480 },
      { name: "farinha de trigo", quantity: 3, unit: "xícaras", gramsEquivalent: 450 },
      { name: "manteiga", quantity: 2, unit: "colheres de sopa", gramsEquivalent: 30 },
      { name: "cebola picada", quantity: 1, unit: "unidade", gramsEquivalent: null },
      { name: "alho picado", quantity: 2, unit: "dentes", gramsEquivalent: null },
      { name: "farinha de rosca", quantity: 2, unit: "xícaras", gramsEquivalent: 200 },
      { name: "ovos batidos", quantity: 2, unit: "unidade", gramsEquivalent: null }
    ],
    steps: [
      { text: "Cozinhe o frango no caldo até ficar macio. Desfie e reserve.", time: 20 },
      { text: "Refogue a cebola e o alho na manteiga, adicione o frango desfiado e tempere a gosto.", time: 10 },
      { text: "Cozinhe as batatas, amasse e misture com a farinha de trigo.", time: 15 },
      { text: "Adicione o caldo de galinha quente aos poucos até formar uma massa lisa.", time: 10 },
      { text: "Deixe a massa esfriar um pouco. Modele as coxinhas, recheando com o frango.", time: 20 },
      { text: "Passe as coxinhas no ovo batido e depois na farinha de rosca.", time: 10 },
      { text: "Frite em óleo quente até dourar.", time: 5 }
    ],
    notes: "Para uma versão mais saudável, asse as coxinhas em forno preaquecido a 200°C por 25 minutos."
  },
  {
    id: 3,
    title: "Pão de Queijo Mineiro",
    category: "Lanches",
    occasion: ["Café da Manhã", "Lanche da Tarde"],
    time: 30,
    servings: 20,
    isFavorite: false,
    isSeasonal: false,
    image: "https://images.unsplash.com/photo-1613484662626-90c6e630f072?w=400&h=300&fit=crop",
    ingredients: [
      { name: "polvilho azedo", quantity: 500, unit: "gramas", gramsEquivalent: 500 },
      { name: "leite", quantity: 1, unit: "xícara", gramsEquivalent: 240 },
      { name: "óleo", quantity: 0.5, unit: "xícara", gramsEquivalent: 120 },
      { name: "ovos", quantity: 2, unit: "unidade", gramsEquivalent: null },
      { name: "queijo minas ralado", quantity: 200, unit: "gramas", gramsEquivalent: 200 },
      { name: "sal", quantity: 1, unit: "colher de chá", gramsEquivalent: 5 }
    ],
    steps: [
      { text: "Ferva o leite com o óleo e o sal.", time: 3 },
      { text: "Despeje sobre o polvilho e misture bem até esfriar.", time: 5 },
      { text: "Adicione os ovos um a um, misturando bem.", time: 3 },
      { text: "Acrescente o queijo ralado e misture até obter uma massa homogênea.", time: 5 },
      { text: "Faça bolinhas com as mãos untadas de óleo.", time: 10 },
      { text: "Asse em forno preaquecido a 180°C por cerca de 20 minutos ou até dourar.", time: 20 }
    ],
    notes: "Você pode congelar as bolinhas cruas e assar diretamente do freezer, apenas aumente o tempo em 5 minutos."
  },
  {
    id: 4,
    title: "Brigadeiro Gourmet",
    category: "Doces",
    occasion: ["Festa de Aniversário"],
    time: 25,
    servings: 40,
    isFavorite: true,
    isSeasonal: false,
    image: "https://images.unsplash.com/photo-1558326567-98ae2405596b?w=400&h=300&fit=crop",
    ingredients: [
      { name: "leite condensado", quantity: 1, unit: "lata", gramsEquivalent: 395 },
      { name: "chocolate em pó", quantity: 4, unit: "colheres de sopa", gramsEquivalent: 40 },
      { name: "manteiga", quantity: 1, unit: "colher de sopa", gramsEquivalent: 15 },
      { name: "chocolate granulado", quantity: 100, unit: "gramas", gramsEquivalent: 100 }
    ],
    steps: [
      { text: "Em uma panela, misture o leite condensado, o chocolate em pó e a manteiga.", time: null },
      { text: "Leve ao fogo médio, mexendo sempre até desgrudar do fundo da panela.", time: 15 },
      { text: "Despeje em um prato untado com manteiga e deixe esfriar completamente.", time: null },
      { text: "Unte as mãos com manteiga e enrole os brigadeiros.", time: 8 },
      { text: "Passe no chocolate granulado.", time: 2 }
    ],
    notes: "Para um brigadeiro cremoso, não deixe a massa no fogo por muito tempo. O ponto certo é quando ela começa a desgrudar do fundo."
  },
  {
    id: 5,
    title: "Rabanada de Natal",
    category: "Doces",
    occasion: ["Natal"],
    time: 40,
    servings: 12,
    isFavorite: false,
    isSeasonal: true,
    image: "https://images.unsplash.com/photo-1609501676725-7186f017a4b7?w=400&h=300&fit=crop",
    ingredients: [
      { name: "pão francês amanhecido", quantity: 6, unit: "unidade", gramsEquivalent: null },
      { name: "leite", quantity: 2, unit: "xícaras", gramsEquivalent: 480 },
      { name: "ovos", quantity: 3, unit: "unidade", gramsEquivalent: null },
      { name: "açúcar", quantity: 1, unit: "xícara", gramsEquivalent: 200 },
      { name: "canela em pó", quantity: 2, unit: "colheres de chá", gramsEquivalent: 6 }
    ],
    steps: [
      { text: "Corte os pães em fatias grossas.", time: null },
      { text: "Misture o leite com metade do açúcar e deixe as fatias de molho por 5 minutos.", time: 5 },
      { text: "Bata os ovos ligeiramente.", time: 2 },
      { text: "Passe cada fatia no ovo batido.", time: null },
      { text: "Frite em óleo quente até dourar dos dois lados.", time: 2 },
      { text: "Misture o açúcar restante com a canela.", time: null },
      { text: "Passe as rabanadas quentes na mistura de açúcar com canela.", time: null }
    ],
    notes: "Use pão do dia anterior para que absorva bem o leite sem desmanchar. Sirva quentinha!"
  },
  {
    id: 6,
    title: "Canjica Cremosa",
    category: "Doces",
    occasion: ["Festa Junina"],
    time: 60,
    servings: 8,
    isFavorite: false,
    isSeasonal: true,
    image: "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=400&h=300&fit=crop",
    ingredients: [
      { name: "milho para canjica", quantity: 500, unit: "gramas", gramsEquivalent: 500 },
      { name: "leite", quantity: 2, unit: "litros", gramsEquivalent: 2000 },
      { name: "leite condensado", quantity: 1, unit: "lata", gramsEquivalent: 395 },
      { name: "açúcar", quantity: 1, unit: "xícara", gramsEquivalent: 200 },
      { name: "leite de coco", quantity: 200, unit: "ml", gramsEquivalent: 200 },
      { name: "canela em pau", quantity: 2, unit: "unidade", gramsEquivalent: null },
      { name: "amendoim torrado", quantity: 0.5, unit: "xícara", gramsEquivalent: 75 },
      { name: "coco ralado", quantity: 100, unit: "gramas", gramsEquivalent: 100 }
    ],
    steps: [
      { text: "Deixe o milho de molho em água por pelo menos 12 horas. Escorra.", time: null },
      { text: "Cozinhe o milho em água até ficar macio (cerca de 40 minutos na panela de pressão).", time: 40 },
      { text: "Adicione o leite, o açúcar e a canela em pau.", time: null },
      { text: "Cozinhe em fogo baixo, mexendo de vez em quando, por 20 minutos.", time: 20 },
      { text: "Adicione o leite condensado e o leite de coco. Cozinhe por mais 10 minutos.", time: 10 },
      { text: "Sirva quente ou fria, decorada com amendoim e coco ralado.", time: null }
    ],
    notes: "Se usar panela de pressão, o milho fica pronto mais rápido. Ajuste o açúcar ao seu gosto!"
  },
  {
    id: 7,
    title: "Feijoada Completa",
    category: "Pratos Principais",
    occasion: ["Almoço de Domingo"],
    time: 180,
    servings: 10,
    isFavorite: true,
    isSeasonal: false,
    image: "https://images.unsplash.com/photo-1628184808089-2d16a7c0e39e?w=400&h=300&fit=crop",
    ingredients: [
      { name: "feijão preto", quantity: 1, unit: "kg", gramsEquivalent: 1000 },
      { name: "costela de porco", quantity: 500, unit: "gramas", gramsEquivalent: 500 },
      { name: "linguiça calabresa", quantity: 400, unit: "gramas", gramsEquivalent: 400 },
      { name: "bacon", quantity: 200, unit: "gramas", gramsEquivalent: 200 },
      { name: "cebola picada", quantity: 2, unit: "unidade", gramsEquivalent: null },
      { name: "alho picado", quantity: 6, unit: "dentes", gramsEquivalent: null },
      { name: "louro", quantity: 3, unit: "folhas", gramsEquivalent: null },
      { name: "laranja", quantity: 1, unit: "unidade", gramsEquivalent: null }
    ],
    steps: [
      { text: "Deixe o feijão de molho na véspera. Escorra e reserve.", time: null },
      { text: "Em uma panela grande, refogue o bacon, a cebola e o alho.", time: 10 },
      { text: "Adicione as carnes e refogue por 10 minutos.", time: 10 },
      { text: "Acrescente o feijão, as folhas de louro e água suficiente para cobrir.", time: null },
      { text: "Cozinhe em fogo baixo por cerca de 2 horas e 30 minutos, ou até o feijão estar macio.", time: 150 },
      { text: "Retire um pouco do caldo com feijão, amasse e retorne à panela para engrossar.", time: 5 },
      { text: "Esprema a laranja sobre a feijoada antes de servir.", time: null }
    ],
    notes: "Sirva com arroz branco, couve refogada, farofa e laranja fatiada. Fica ainda melhor no dia seguinte!"
  },
  {
    id: 8,
    title: "Torta de Limão",
    category: "Bolos e Tortas",
    occasion: ["Sobremesa"],
    time: 45,
    servings: 8,
    isFavorite: false,
    isSeasonal: false,
    image: "https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=400&h=300&fit=crop",
    ingredients: [
      { name: "biscoito maisena", quantity: 200, unit: "gramas", gramsEquivalent: 200 },
      { name: "manteiga derretida", quantity: 100, unit: "gramas", gramsEquivalent: 100 },
      { name: "leite condensado", quantity: 1, unit: "lata", gramsEquivalent: 395 },
      { name: "suco de limão", quantity: 0.5, unit: "xícara", gramsEquivalent: 120 },
      { name: "creme de leite", quantity: 1, unit: "lata", gramsEquivalent: 300 },
      { name: "claras", quantity: 3, unit: "unidade", gramsEquivalent: null },
      { name: "açúcar", quantity: 6, unit: "colheres de sopa", gramsEquivalent: 90 }
    ],
    steps: [
      { text: "Triture os biscoitos e misture com a manteiga derretida.", time: 5 },
      { text: "Forre uma forma removível com a mistura, pressionando bem. Leve ao forno a 180°C por 10 minutos.", time: 10 },
      { text: "Misture o leite condensado com o suco de limão e metade do creme de leite.", time: 5 },
      { text: "Despeje sobre a base de biscoito e leve à geladeira por 2 horas.", time: null },
      { text: "Bata as claras em neve, adicionando o açúcar aos poucos.", time: 8 },
      { text: "Espalhe o merengue sobre a torta e leve ao forno para dourar levemente.", time: 5 },
      { text: "Leve novamente à geladeira até a hora de servir.", time: null }
    ],
    notes: "Para um sabor mais intenso, use raspas de limão na mistura do recheio."
  }
];

export const categories = [
  "Todos",
  "Bolos e Tortas",
  "Salgados",
  "Lanches",
  "Doces",
  "Pratos Principais"
];

export const occasions = [
  "Todas",
  "Café da Manhã",
  "Lanche da Tarde",
  "Almoço de Domingo",
  "Festa de Aniversário",
  "Natal",
  "Festa Junina",
  "Sobremesa"
];
