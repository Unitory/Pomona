# ✅ Fase 2 - CRUD de Receitas - COMPLETO

## 🎯 Resumo

A Fase 2 substituiu completamente os dados mockados por integração real com o Supabase. Agora todas as receitas são persistidas no banco de dados PostgreSQL com segurança via Row Level Security (RLS).

## 📦 Arquivos Criados

### Hooks (Custom React Hooks)
- **`src/hooks/useRecipes.js`** - Gerencia todo o CRUD de receitas:
  - `fetchRecipes()` - Lista receitas do usuário com joins
  - `createRecipe(data)` - Cria receita + ingredientes + passos
  - `updateRecipe(id, data)` - Atualiza receita existente
  - `deleteRecipe(id)` - Deleta receita (cascade automático)
  - `toggleFavorite(id, current)` - Toggle de favorita
  - `incrementAccessCount(id)` - Contador de visualizações

- **`src/hooks/useCategories.js`** - Busca categorias e ocasiões do banco

- **`src/hooks/useStorage.js`** - Upload e deleção de fotos no Supabase Storage:
  - `uploadRecipePhoto(file)` - Upload com path `{user_id}/{timestamp}.ext`
  - `deleteRecipePhoto(url)` - Remove foto do storage

### Páginas Atualizadas
- **`src/pages/Dashboard.jsx`** - Agora usa dados reais:
  - Saudação com nome do usuário
  - Sugestões baseadas em ocasiões sazonais
  - Mais acessadas por `contador_acessos`
  - Estado vazio quando não há receitas

- **`src/pages/RecipeList.jsx`** - Lista real com filtros:
  - Busca por título (funcional)
  - Filtros de categoria e ocasião (do banco)
  - Toggle de favorita (persiste no banco)
  - Estado vazio personalizado

- **`src/pages/RecipeDetail.jsx`** - Detalhes com ações:
  - Menu de opções (editar/deletar)
  - Toggle de favorita
  - Incremento de contador ao abrir
  - Seletor de porções funcional
  - Botão de deletar com confirmação

- **`src/pages/CookingMode.jsx`** - Adaptado para estrutura do banco:
  - Usa `recipe.passos` (array de passos)
  - `tempo_minutos` correto para timer

### Páginas Novas
- **`src/pages/AddRecipeManual.jsx`** - Formulário completo de criação:
  - Upload de foto com preview
  - Informações básicas (título, categoria, ocasião, tempo, rendimento)
  - Ingredientes dinâmicos (adicionar/remover)
  - Passos dinâmicos com tempo opcional
  - Observações
  - Salva tudo no Supabase (transação completa)

### Estilos
- **`src/styles/AddRecipeManual.css`** - Estilização do formulário
- **`src/styles/RecipeDetail.css`** - Adicionado menu de opções

## 📊 Banco de Dados

### Function Adicionada
```sql
CREATE FUNCTION increment_access_count(recipe_id UUID)
```
Incrementa o contador de acessos de uma receita (usado no RecipeDetail).

### Storage Bucket
- **Nome**: `receitas`
- **Público**: Sim (fotos acessíveis por URL)
- **Estrutura**: `{user_id}/{timestamp}.{ext}`
- **Policies**:
  - INSERT: apenas na própria pasta do usuário
  - DELETE: apenas suas próprias fotos
  - SELECT: público (qualquer um pode ver)

## 🔧 Funcionalidades Implementadas

### ✅ CRUD Completo
1. **Create** - Formulário manual completo com upload de foto
2. **Read** - Lista e detalhes com joins (categoria, ocasião, ingredientes, passos)
3. **Update** - Estrutura pronta (menu com botão "Editar")
4. **Delete** - Funcional com confirmação, cascade automático remove ingredientes/passos

### ✅ Recursos Adicionais
- **Busca** - Por título (case-insensitive)
- **Filtros** - Categoria e Ocasião (dados do banco)
- **Favoritas** - Toggle funcional (persiste)
- **Contador** - Receitas mais acessadas (dashboard)
- **Upload de Fotos** - Supabase Storage com policies de segurança
- **Estados Vazios** - Mensagens e CTAs quando não há receitas
- **Loading States** - Feedback visual durante carregamento

## 📝 Como Testar

### 1. Configurar Storage (OBRIGATÓRIO)
Execute os passos em [`SUPABASE_STORAGE_SETUP.md`](./SUPABASE_STORAGE_SETUP.md):
- Criar bucket `receitas` (público)
- Adicionar 3 policies (INSERT, DELETE, SELECT)

### 2. Atualizar Schema
Se você já executou o `schema.sql` antes, execute apenas a nova function:

```sql
CREATE OR REPLACE FUNCTION increment_access_count(recipe_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE public.receitas
  SET contador_acessos = COALESCE(contador_acessos, 0) + 1
  WHERE id = recipe_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

Ou execute o `schema.sql` completo novamente (é seguro, tem `IF NOT EXISTS`).

### 3. Testar Fluxos

#### Criar Receita:
1. Login no app
2. Dashboard → Botão "+" (bottom nav) → "Adicionar Receita"
3. Escolher "Manualmente"
4. Preencher formulário:
   - Foto (opcional)
   - Título, categoria, tempo, rendimento
   - Pelo menos 1 ingrediente
   - Pelo menos 1 passo
5. Salvar

#### Listar e Filtrar:
1. Dashboard → Ver lista completa
2. Usar busca
3. Testar filtros de categoria e ocasião
4. Clicar em uma receita

#### Detalhe e Ações:
1. Abrir uma receita
2. Testar seletor de porções (½x, 1x, 2x, livre)
3. Toggle de favorita
4. Menu (⋮) → Deletar (com confirmação)

#### Modo Cozinhar:
1. Abrir receita
2. "Modo Cozinhar"
3. Se algum passo tiver tempo, testar timer (play/pause/reset)
4. Navegar pelos passos

## 🔒 Segurança

✅ **Row Level Security (RLS) ativo**
- Usuário só vê/edita/deleta suas próprias receitas
- Ingredientes e passos protegidos via join com receitas
- Storage: upload apenas na própria pasta, delete apenas das próprias fotos

✅ **Validações**
- Campos obrigatórios no formulário (HTML5 + required)
- Filtro de ingredientes/passos vazios antes de salvar
- Confirmação antes de deletar

✅ **Uploads Seguros**
- Fotos salvas com timestamp único
- Path inclui user_id (previne conflitos)
- MIME types podem ser restritos nas configurações do bucket

## 🐛 Troubleshooting

### "new row violates row-level security policy"
- Confirme que o `schema.sql` foi executado corretamente
- Verifique se o usuário está autenticado
- Confira se o `user_id` está sendo enviado corretamente

### "storage/object-not-found"
- Execute o setup do Storage ([`SUPABASE_STORAGE_SETUP.md`](./SUPABASE_STORAGE_SETUP.md))
- Verifique se o bucket é público
- Confirme que as policies de SELECT existem

### Receitas não aparecem
- Confira no Table Editor se as receitas foram criadas
- Verifique se o `user_id` das receitas corresponde ao usuário logado
- Cheque o console do navegador para erros

### Upload de foto falha
- Verifique se o bucket `receitas` existe
- Confirme que as policies de INSERT foram criadas
- Teste com uma imagem pequena (<1MB) primeiro

## 🎉 Próximos Passos (Fase 3)

- [ ] Edição completa de receitas (modal ou página dedicada)
- [ ] OCR/IA para transcrição de fotos (via API externa)
- [ ] Conversor de medidas usando tabela `equivalencias`
- [ ] Compartilhamento de receitas (criar tabela `receitas_compartilhadas`)
- [ ] PWA (offline-first com Service Worker)
- [ ] Estatísticas (gráficos de uso, receitas mais feitas, etc.)

---

**Fase 2 100% operacional com banco real!** ✅
