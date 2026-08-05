-- =============================================
-- TABELAS
-- =============================================

-- Categorias de receitas
CREATE TABLE IF NOT EXISTS categorias (
  id SERIAL PRIMARY KEY,
  nome TEXT NOT NULL UNIQUE,
  icone TEXT
);

-- Ocasiões especiais
CREATE TABLE IF NOT EXISTS ocasioes (
  id SERIAL PRIMARY KEY,
  nome TEXT NOT NULL UNIQUE,
  icone TEXT
);

-- Receitas
CREATE TABLE IF NOT EXISTS receitas (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  titulo TEXT NOT NULL,
  categoria_id INTEGER REFERENCES categorias(id),
  ocasiao_id INTEGER REFERENCES ocasioes(id),
  tempo_minutos INTEGER,
  rendimento_base NUMERIC,
  rendimento_unidade TEXT,
  foto_url TEXT,
  observacoes TEXT,
  favorita BOOLEAN DEFAULT false,
  contador_acessos INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Ingredientes das receitas
CREATE TABLE IF NOT EXISTS ingredientes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  receita_id UUID NOT NULL REFERENCES receitas(id) ON DELETE CASCADE,
  quantidade NUMERIC NOT NULL,
  unidade TEXT NOT NULL,
  nome TEXT NOT NULL,
  ordem INTEGER NOT NULL
);

-- Passos do modo de preparo
CREATE TABLE IF NOT EXISTS passos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  receita_id UUID NOT NULL REFERENCES receitas(id) ON DELETE CASCADE,
  ordem INTEGER NOT NULL,
  texto TEXT NOT NULL,
  tempo_minutos INTEGER
);

-- Equivalências de medidas por usuário
CREATE TABLE IF NOT EXISTS equivalencias (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  nome_normalizado TEXT NOT NULL,
  gramas_por_xicara NUMERIC NOT NULL,
  UNIQUE(user_id, nome_normalizado)
);

-- =============================================
-- ÍNDICES
-- =============================================

CREATE INDEX IF NOT EXISTS idx_receitas_user_id ON receitas(user_id);
CREATE INDEX IF NOT EXISTS idx_receitas_categoria ON receitas(categoria_id);
CREATE INDEX IF NOT EXISTS idx_receitas_ocasiao ON receitas(ocasiao_id);
CREATE INDEX IF NOT EXISTS idx_ingredientes_receita ON ingredientes(receita_id);
CREATE INDEX IF NOT EXISTS idx_passos_receita ON passos(receita_id);
CREATE INDEX IF NOT EXISTS idx_equivalencias_user ON equivalencias(user_id);

-- =============================================
-- ROW LEVEL SECURITY (RLS)
-- =============================================

-- Habilitar RLS em todas as tabelas
ALTER TABLE categorias ENABLE ROW LEVEL SECURITY;
ALTER TABLE ocasioes ENABLE ROW LEVEL SECURITY;
ALTER TABLE receitas ENABLE ROW LEVEL SECURITY;
ALTER TABLE ingredientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE passos ENABLE ROW LEVEL SECURITY;
ALTER TABLE equivalencias ENABLE ROW LEVEL SECURITY;

-- Policies para categorias (leitura pública para autenticados)
DROP POLICY IF EXISTS "Categorias visíveis para autenticados" ON categorias;
CREATE POLICY "Categorias visíveis para autenticados"
  ON categorias FOR SELECT
  TO authenticated
  USING (true);

-- Policies para ocasiões (leitura pública para autenticados)
DROP POLICY IF EXISTS "Ocasiões visíveis para autenticados" ON ocasioes;
CREATE POLICY "Ocasiões visíveis para autenticados"
  ON ocasioes FOR SELECT
  TO authenticated
  USING (true);

-- Policies para receitas
DROP POLICY IF EXISTS "Usuários veem apenas suas receitas" ON receitas;
CREATE POLICY "Usuários veem apenas suas receitas"
  ON receitas FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Usuários criam suas próprias receitas" ON receitas;
CREATE POLICY "Usuários criam suas próprias receitas"
  ON receitas FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Usuários atualizam suas próprias receitas" ON receitas;
CREATE POLICY "Usuários atualizam suas próprias receitas"
  ON receitas FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Usuários deletam suas próprias receitas" ON receitas;
CREATE POLICY "Usuários deletam suas próprias receitas"
  ON receitas FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Policies para ingredientes (via join com receitas)
DROP POLICY IF EXISTS "Usuários veem ingredientes de suas receitas" ON ingredientes;
CREATE POLICY "Usuários veem ingredientes de suas receitas"
  ON ingredientes FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM receitas
      WHERE receitas.id = ingredientes.receita_id
      AND receitas.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Usuários criam ingredientes em suas receitas" ON ingredientes;
CREATE POLICY "Usuários criam ingredientes em suas receitas"
  ON ingredientes FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM receitas
      WHERE receitas.id = ingredientes.receita_id
      AND receitas.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Usuários atualizam ingredientes de suas receitas" ON ingredientes;
CREATE POLICY "Usuários atualizam ingredientes de suas receitas"
  ON ingredientes FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM receitas
      WHERE receitas.id = ingredientes.receita_id
      AND receitas.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Usuários deletam ingredientes de suas receitas" ON ingredientes;
CREATE POLICY "Usuários deletam ingredientes de suas receitas"
  ON ingredientes FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM receitas
      WHERE receitas.id = ingredientes.receita_id
      AND receitas.user_id = auth.uid()
    )
  );

-- Policies para passos (via join com receitas)
DROP POLICY IF EXISTS "Usuários veem passos de suas receitas" ON passos;
CREATE POLICY "Usuários veem passos de suas receitas"
  ON passos FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM receitas
      WHERE receitas.id = passos.receita_id
      AND receitas.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Usuários criam passos em suas receitas" ON passos;
CREATE POLICY "Usuários criam passos em suas receitas"
  ON passos FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM receitas
      WHERE receitas.id = passos.receita_id
      AND receitas.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Usuários atualizam passos de suas receitas" ON passos;
CREATE POLICY "Usuários atualizam passos de suas receitas"
  ON passos FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM receitas
      WHERE receitas.id = passos.receita_id
      AND receitas.user_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "Usuários deletam passos de suas receitas" ON passos;
CREATE POLICY "Usuários deletam passos de suas receitas"
  ON passos FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM receitas
      WHERE receitas.id = passos.receita_id
      AND receitas.user_id = auth.uid()
    )
  );

-- Policies para equivalências
DROP POLICY IF EXISTS "Usuários veem suas próprias equivalências" ON equivalencias;
CREATE POLICY "Usuários veem suas próprias equivalências"
  ON equivalencias FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Usuários criam suas próprias equivalências" ON equivalencias;
CREATE POLICY "Usuários criam suas próprias equivalências"
  ON equivalencias FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Usuários atualizam suas próprias equivalências" ON equivalencias;
CREATE POLICY "Usuários atualizam suas próprias equivalências"
  ON equivalencias FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Usuários deletam suas próprias equivalências" ON equivalencias;
CREATE POLICY "Usuários deletam suas próprias equivalências"
  ON equivalencias FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- =============================================
-- SEEDS
-- =============================================

-- Inserir categorias
INSERT INTO categorias (nome, icone) VALUES
  ('Doces', '🍰'),
  ('Salgados', '🥟'),
  ('Massas', '🍝'),
  ('Carnes', '🥩'),
  ('Sopas', '🍲'),
  ('Bebidas', '🥤'),
  ('Lanches', '🥪'),
  ('Saladas', '🥗')
ON CONFLICT (nome) DO NOTHING;

-- Inserir ocasiões
INSERT INTO ocasioes (nome, icone) VALUES
  ('Natal', '🎄'),
  ('Ano Novo', '🎆'),
  ('Páscoa', '🐰'),
  ('Festa Junina', '🌽'),
  ('Halloween', '🎃'),
  ('Carnaval', '🎭'),
  ('Aniversário', '🎂'),
  ('Churrasco', '🍖')
ON CONFLICT (nome) DO NOTHING;

-- =============================================
-- (REMOVIDO) FUNCTION E TRIGGER DE EQUIVALÊNCIAS PADRÃO
-- =============================================
-- Antes, cada novo usuário recebia 10 equivalências fixas copiadas pra
-- sua conta. Isso foi substituído pelo catálogo global "equivalencias_catalogo"
-- (ver mais abaixo), que já vem pronto com uma lista bem mais completa e
-- não precisa ser duplicado por usuário. A tabela "equivalencias" por
-- usuário continua existindo, mas agora serve só para adições/ajustes
-- pessoais do usuário.
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS create_default_equivalencias();

-- =============================================
-- FUNCTION PARA INCREMENTAR CONTADOR DE ACESSOS
-- =============================================

CREATE OR REPLACE FUNCTION increment_access_count(recipe_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE public.receitas
  SET contador_acessos = COALESCE(contador_acessos, 0) + 1
  WHERE id = recipe_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================
-- COMPARTILHAMENTO DE RECEITAS POR LINK
-- =============================================
-- Cada linha é um "link de compartilhamento" (token = id) apontando pra
-- uma receita. Quem tem o link consegue ver a receita e importar uma
-- cópia pra própria conta, sem precisar fazer parte de nenhum grupo.

CREATE TABLE IF NOT EXISTS compartilhamentos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  receita_id UUID NOT NULL REFERENCES receitas(id) ON DELETE CASCADE,
  criado_por UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_compartilhamentos_receita ON compartilhamentos(receita_id);

ALTER TABLE compartilhamentos ENABLE ROW LEVEL SECURITY;

-- Só o dono da receita pode criar, ver e revogar os próprios links.
-- (O acesso de quem RECEBE o link não passa por aqui, e sim pela function
-- abaixo, que roda com privilégios elevados e não expõe a tabela inteira.)
DROP POLICY IF EXISTS "Usuários gerenciam compartilhamentos das próprias receitas" ON compartilhamentos;
CREATE POLICY "Usuários gerenciam compartilhamentos das próprias receitas"
  ON compartilhamentos FOR ALL
  TO authenticated
  USING (criado_por = auth.uid())
  WITH CHECK (criado_por = auth.uid() AND EXISTS (
    SELECT 1 FROM receitas WHERE receitas.id = compartilhamentos.receita_id AND receitas.user_id = auth.uid()
  ));

-- Function pública (SECURITY DEFINER) que resolve um token de compartilhamento
-- em um JSON com a receita completa (ingredientes e passos inclusos).
-- Não expõe a tabela compartilhamentos nem os dados de outros usuários —
-- só retorna algo se o token exato existir.
CREATE OR REPLACE FUNCTION get_receita_compartilhada(p_token UUID)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'id', r.id,
    'titulo', r.titulo,
    'tempo_minutos', r.tempo_minutos,
    'rendimento_base', r.rendimento_base,
    'rendimento_unidade', r.rendimento_unidade,
    'foto_url', r.foto_url,
    'observacoes', r.observacoes,
    'categoria_id', r.categoria_id,
    'ingredientes', (
      SELECT COALESCE(json_agg(json_build_object(
        'quantidade', i.quantidade,
        'unidade', i.unidade,
        'nome', i.nome
      ) ORDER BY i.ordem), '[]'::json)
      FROM ingredientes i WHERE i.receita_id = r.id
    ),
    'passos', (
      SELECT COALESCE(json_agg(json_build_object(
        'texto', p.texto,
        'tempo_minutos', p.tempo_minutos
      ) ORDER BY p.ordem), '[]'::json)
      FROM passos p WHERE p.receita_id = r.id
    )
  ) INTO result
  FROM compartilhamentos c
  JOIN receitas r ON r.id = c.receita_id
  WHERE c.id = p_token;

  RETURN result;
END;
$$;

GRANT EXECUTE ON FUNCTION get_receita_compartilhada(UUID) TO anon, authenticated;

-- =============================================
-- CATÁLOGO DE INGREDIENTES (autocomplete)
-- =============================================

CREATE TABLE IF NOT EXISTS ingredientes_catalogo (
  id SERIAL PRIMARY KEY,
  nome TEXT NOT NULL UNIQUE,
  unidade_padrao TEXT
);

CREATE INDEX IF NOT EXISTS idx_ingredientes_catalogo_nome ON ingredientes_catalogo(nome text_pattern_ops);

ALTER TABLE ingredientes_catalogo ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Catálogo de ingredientes visível para autenticados" ON ingredientes_catalogo;
CREATE POLICY "Catálogo de ingredientes visível para autenticados"
  ON ingredientes_catalogo FOR SELECT
  TO authenticated
  USING (true);

INSERT INTO ingredientes_catalogo (nome, unidade_padrao) VALUES
  -- Farinhas, féculas e fermentos
  ('Farinha de trigo', 'xícara'),
  ('Farinha de trigo integral', 'xícara'),
  ('Farinha de rosca', 'xícara'),
  ('Farinha de mandioca', 'xícara'),
  ('Farinha de milho', 'xícara'),
  ('Farinha de arroz', 'xícara'),
  ('Farinha de aveia', 'xícara'),
  ('Fubá', 'xícara'),
  ('Amido de milho', 'colher de sopa'),
  ('Polvilho azedo', 'xícara'),
  ('Polvilho doce', 'xícara'),
  ('Fermento químico', 'colher de chá'),
  ('Fermento biológico seco', 'colher de chá'),
  ('Fermento biológico fresco', 'grama'),
  ('Bicarbonato de sódio', 'colher de chá'),
  ('Gelatina em pó incolor', 'colher de sopa'),
  ('Gelatina em pó sabor morango', 'unidade'),

  -- Açúcares e adoçantes
  ('Açúcar refinado', 'xícara'),
  ('Açúcar cristal', 'xícara'),
  ('Açúcar mascavo', 'xícara'),
  ('Açúcar de confeiteiro', 'xícara'),
  ('Açúcar demerara', 'xícara'),
  ('Mel', 'colher de sopa'),
  ('Melado de cana', 'colher de sopa'),
  ('Adoçante', 'colher de chá'),
  ('Glucose de milho', 'colher de sopa'),

  -- Laticínios e ovos
  ('Leite integral', 'xícara'),
  ('Leite desnatado', 'xícara'),
  ('Leite em pó', 'colher de sopa'),
  ('Leite condensado', 'lata'),
  ('Creme de leite', 'caixa'),
  ('Manteiga', 'colher de sopa'),
  ('Margarina', 'colher de sopa'),
  ('Requeijão', 'colher de sopa'),
  ('Cream cheese', 'colher de sopa'),
  ('Queijo mussarela', 'grama'),
  ('Queijo prato', 'grama'),
  ('Queijo parmesão ralado', 'colher de sopa'),
  ('Queijo minas', 'grama'),
  ('Queijo coalho', 'grama'),
  ('Queijo cheddar', 'fatia'),
  ('Iogurte natural', 'unidade'),
  ('Ovo', 'unidade'),
  ('Clara de ovo', 'unidade'),
  ('Gema de ovo', 'unidade'),

  -- Óleos e gorduras
  ('Óleo de soja', 'xícara'),
  ('Óleo de girassol', 'xícara'),
  ('Azeite de oliva', 'colher de sopa'),
  ('Óleo de coco', 'colher de sopa'),
  ('Banha de porco', 'colher de sopa'),

  -- Carnes, aves e peixes
  ('Peito de frango', 'grama'),
  ('Coxa de frango', 'unidade'),
  ('Frango inteiro', 'unidade'),
  ('Carne moída', 'grama'),
  ('Carne bovina para cozinhar', 'grama'),
  ('Alcatra', 'grama'),
  ('Picanha', 'grama'),
  ('Filé mignon', 'grama'),
  ('Costela bovina', 'grama'),
  ('Carne de porco', 'grama'),
  ('Lombo suíno', 'grama'),
  ('Bacon', 'fatia'),
  ('Linguiça calabresa', 'grama'),
  ('Linguiça toscana', 'grama'),
  ('Presunto', 'fatia'),
  ('Peito de peru', 'fatia'),
  ('Tilápia', 'grama'),
  ('Salmão', 'grama'),
  ('Bacalhau', 'grama'),
  ('Camarão', 'grama'),
  ('Atum em lata', 'lata'),
  ('Sardinha em lata', 'lata'),

  -- Legumes, verduras e tubérculos
  ('Batata', 'unidade'),
  ('Batata doce', 'unidade'),
  ('Mandioca', 'grama'),
  ('Cenoura', 'unidade'),
  ('Cebola', 'unidade'),
  ('Cebola roxa', 'unidade'),
  ('Alho', 'dente'),
  ('Tomate', 'unidade'),
  ('Tomate cereja', 'xícara'),
  ('Pimentão verde', 'unidade'),
  ('Pimentão vermelho', 'unidade'),
  ('Pimentão amarelo', 'unidade'),
  ('Abobrinha', 'unidade'),
  ('Abóbora', 'grama'),
  ('Berinjela', 'unidade'),
  ('Chuchu', 'unidade'),
  ('Pepino', 'unidade'),
  ('Alface', 'folha'),
  ('Rúcula', 'xícara'),
  ('Espinafre', 'xícara'),
  ('Couve', 'folha'),
  ('Repolho', 'xícara'),
  ('Brócolis', 'xícara'),
  ('Couve-flor', 'xícara'),
  ('Vagem', 'xícara'),
  ('Milho verde', 'xícara'),
  ('Ervilha', 'xícara'),
  ('Beterraba', 'unidade'),
  ('Quiabo', 'xícara'),
  ('Palmito', 'grama'),
  ('Champignon', 'xícara'),
  ('Cogumelo paris', 'xícara'),

  -- Temperos e ervas
  ('Sal', 'colher de chá'),
  ('Pimenta do reino', 'colher de chá'),
  ('Pimenta calabresa', 'colher de chá'),
  ('Páprica doce', 'colher de chá'),
  ('Páprica picante', 'colher de chá'),
  ('Cominho', 'colher de chá'),
  ('Orégano', 'colher de chá'),
  ('Manjericão', 'folha'),
  ('Salsinha', 'colher de sopa'),
  ('Cebolinha', 'colher de sopa'),
  ('Coentro', 'colher de sopa'),
  ('Louro', 'folha'),
  ('Alecrim', 'ramo'),
  ('Tomilho', 'ramo'),
  ('Canela em pó', 'colher de chá'),
  ('Canela em pau', 'unidade'),
  ('Cravo da índia', 'unidade'),
  ('Noz-moscada', 'colher de chá'),
  ('Gengibre', 'colher de chá'),
  ('Curry', 'colher de chá'),
  ('Açafrão', 'colher de chá'),
  ('Colorau', 'colher de chá'),
  ('Caldo de legumes', 'tablete'),
  ('Caldo de galinha', 'tablete'),
  ('Molho de soja', 'colher de sopa'),
  ('Molho inglês', 'colher de sopa'),
  ('Molho de pimenta', 'colher de chá'),
  ('Vinagre branco', 'colher de sopa'),
  ('Vinagre de maçã', 'colher de sopa'),
  ('Suco de limão', 'colher de sopa'),
  ('Extrato de tomate', 'colher de sopa'),
  ('Molho de tomate pronto', 'xícara'),
  ('Mostarda', 'colher de sopa'),
  ('Maionese', 'colher de sopa'),
  ('Ketchup', 'colher de sopa'),

  -- Grãos, massas e cereais
  ('Arroz branco', 'xícara'),
  ('Arroz integral', 'xícara'),
  ('Feijão carioca', 'xícara'),
  ('Feijão preto', 'xícara'),
  ('Lentilha', 'xícara'),
  ('Grão-de-bico', 'xícara'),
  ('Quinoa', 'xícara'),
  ('Aveia em flocos', 'xícara'),
  ('Macarrão espaguete', 'grama'),
  ('Macarrão penne', 'grama'),
  ('Macarrão parafuso', 'grama'),
  ('Lasanha (massa)', 'unidade'),
  ('Massa de pastel', 'unidade'),
  ('Massa folhada', 'unidade'),
  ('Pão de forma', 'fatia'),
  ('Pão francês', 'unidade'),
  ('Pão de alho', 'unidade'),
  ('Tapioca (goma)', 'colher de sopa'),
  ('Granola', 'xícara'),

  -- Chocolates e ingredientes de doces
  ('Chocolate em pó', 'colher de sopa'),
  ('Chocolate meio amargo', 'grama'),
  ('Chocolate ao leite', 'grama'),
  ('Chocolate branco', 'grama'),
  ('Cacau em pó', 'colher de sopa'),
  ('Achocolatado em pó', 'colher de sopa'),
  ('Coco ralado', 'xícara'),
  ('Leite de coco', 'xícara'),
  ('Essência de baunilha', 'colher de chá'),
  ('Raspas de limão', 'colher de chá'),
  ('Raspas de laranja', 'colher de chá'),
  ('Confeitos coloridos', 'colher de sopa'),
  ('Granulado de chocolate', 'colher de sopa'),
  ('Doce de leite', 'colher de sopa'),
  ('Goiabada', 'grama'),

  -- Frutas
  ('Banana', 'unidade'),
  ('Banana nanica', 'unidade'),
  ('Maçã', 'unidade'),
  ('Limão', 'unidade'),
  ('Laranja', 'unidade'),
  ('Abacaxi', 'unidade'),
  ('Morango', 'xícara'),
  ('Uva', 'xícara'),
  ('Manga', 'unidade'),
  ('Mamão', 'unidade'),
  ('Abacate', 'unidade'),
  ('Coco fresco', 'unidade'),
  ('Maracujá', 'unidade'),
  ('Uva passa', 'colher de sopa'),

  -- Nozes e sementes
  ('Castanha do pará', 'xícara'),
  ('Castanha de caju', 'xícara'),
  ('Amendoim', 'xícara'),
  ('Amêndoa', 'xícara'),
  ('Nozes', 'xícara'),
  ('Semente de chia', 'colher de sopa'),
  ('Semente de linhaça', 'colher de sopa'),
  ('Gergelim', 'colher de sopa'),

  -- Bebidas usadas em receitas
  ('Água', 'xícara'),
  ('Água morna', 'xícara'),
  ('Vinho branco', 'xícara'),
  ('Vinho tinto', 'xícara'),
  ('Cerveja', 'lata'),
  ('Café coado', 'xícara'),
  ('Café em pó', 'colher de sopa')
ON CONFLICT (nome) DO NOTHING;

-- =============================================
-- CATÁLOGO DE EQUIVALÊNCIAS DE MEDIDAS (conversor)
-- =============================================
-- Base pronta e compartilhada de gramas por xícara para os ingredientes
-- mais comuns na cozinha brasileira. É somente leitura para os usuários;
-- cada usuário pode ainda adicionar/editar os SEUS próprios ingredientes
-- na tabela "equivalencias" (per-user), que tem prioridade sobre o
-- catálogo global quando o nome coincide.

CREATE TABLE IF NOT EXISTS equivalencias_catalogo (
  id SERIAL PRIMARY KEY,
  nome_normalizado TEXT NOT NULL UNIQUE,
  gramas_por_xicara NUMERIC NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_equivalencias_catalogo_nome ON equivalencias_catalogo(nome_normalizado text_pattern_ops);

ALTER TABLE equivalencias_catalogo ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Catálogo de equivalências visível para autenticados" ON equivalencias_catalogo;
CREATE POLICY "Catálogo de equivalências visível para autenticados"
  ON equivalencias_catalogo FOR SELECT
  TO authenticated
  USING (true);

INSERT INTO equivalencias_catalogo (nome_normalizado, gramas_por_xicara) VALUES
  -- Farinhas, féculas e fermentos
  ('farinha de trigo', 120),
  ('farinha de trigo integral', 130),
  ('farinha de rosca', 108),
  ('farinha de mandioca', 115),
  ('farinha de milho', 160),
  ('farinha de arroz', 158),
  ('farinha de aveia', 90),
  ('fubá', 150),
  ('amido de milho', 128),
  ('polvilho azedo', 140),
  ('polvilho doce', 140),
  ('fermento químico', 4),
  ('fermento biológico seco', 4),
  ('fermento biológico fresco', 8),
  ('bicarbonato de sódio', 220),

  -- Açúcares e adoçantes
  ('açúcar', 200),
  ('açúcar refinado', 200),
  ('açúcar cristal', 180),
  ('açúcar de confeiteiro', 120),
  ('açúcar mascavo', 220),
  ('açúcar demerara', 190),
  ('mel', 340),
  ('melado de cana', 340),
  ('glucose de milho', 330),

  -- Gorduras e laticínios
  ('manteiga', 227),
  ('margarina', 227),
  ('óleo', 218),
  ('óleo de soja', 218),
  ('azeite de oliva', 216),
  ('leite', 240),
  ('leite integral', 240),
  ('leite desnatado', 245),
  ('leite condensado', 330),
  ('creme de leite', 240),
  ('iogurte natural', 245),
  ('queijo ralado', 100),
  ('queijo parmesão ralado', 90),
  ('requeijão', 250),
  ('cream cheese', 232),

  -- Grãos, cereais e leguminosas cruas
  ('arroz cru', 185),
  ('arroz integral cru', 190),
  ('feijão cru', 190),
  ('lentilha crua', 200),
  ('grão de bico cru', 200),
  ('quinoa crua', 170),
  ('aveia em flocos', 90),
  ('granola', 100),
  ('milho de pipoca', 165),
  ('macarrão cru', 100),

  -- Chocolate e confeitaria
  ('chocolate em pó', 100),
  ('chocolate em pó 50%', 100),
  ('achocolatado em pó', 130),
  ('chocolate ao leite picado', 170),
  ('chocolate meio amargo picado', 170),
  ('gotas de chocolate', 170),
  ('coco ralado', 80),
  ('leite de coco', 240),
  ('geleia', 320),
  ('goiabada em pedaços', 200),

  -- Frutas, secos e sementes
  ('uva passa', 145),
  ('damasco seco picado', 130),
  ('tâmara picada', 145),
  ('castanha de caju picada', 130),
  ('castanha do pará picada', 135),
  ('amendoim picado', 145),
  ('amêndoas laminadas', 90),
  ('nozes', 100),
  ('semente de chia', 12),
  ('semente de linhaça', 10),
  ('gergelim', 10),

  -- Temperos e outros secos
  ('sal', 240),
  ('sal refinado', 240),
  ('canela em pó', 8),
  ('café em pó', 6),

  -- Líquidos diversos
  ('água', 240),
  ('vinho branco', 235),
  ('vinho tinto', 235),
  ('caldo de legumes', 240),
  ('suco de limão', 240)
ON CONFLICT (nome_normalizado) DO NOTHING;

-- =============================================
-- STORAGE (bucket de fotos: receitas e avatares)
-- =============================================

INSERT INTO storage.buckets (id, name, public)
VALUES ('receitas', 'receitas', true)
ON CONFLICT (id) DO NOTHING;

-- Upload: usuário só pode enviar para a própria pasta ({user_id}/...)
DROP POLICY IF EXISTS "Usuários autenticados podem fazer upload" ON storage.objects;
CREATE POLICY "Usuários autenticados podem fazer upload"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'receitas'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- Update: necessário para o avatar, que sobrescreve o mesmo arquivo (upsert)
DROP POLICY IF EXISTS "Usuários atualizam seus próprios arquivos" ON storage.objects;
CREATE POLICY "Usuários atualizam seus próprios arquivos"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'receitas'
    AND auth.uid()::text = (storage.foldername(name))[1]
  )
  WITH CHECK (
    bucket_id = 'receitas'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- Delete: usuário só pode apagar arquivos da própria pasta
DROP POLICY IF EXISTS "Usuários deletam apenas suas fotos" ON storage.objects;
CREATE POLICY "Usuários deletam apenas suas fotos"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'receitas'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );

-- Select: bucket é público, qualquer um (autenticado ou não) pode visualizar
DROP POLICY IF EXISTS "Todos podem visualizar fotos" ON storage.objects;
CREATE POLICY "Todos podem visualizar fotos"
  ON storage.objects FOR SELECT
  TO authenticated, anon
  USING (bucket_id = 'receitas');
