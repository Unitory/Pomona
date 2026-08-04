# 📱 App de Receitas - Protótipo de Alta Fidelidade

Protótipo navegável de um aplicativo mobile de receitas pessoais, desenvolvido em React.

## 🎯 Sobre o Projeto

Aplicativo mobile de receitas pessoais com autenticação real via Supabase. Atualmente em desenvolvimento incremental: autenticação implementada, CRUD de receitas em próximas fases.

## ✨ Funcionalidades Implementadas

### Navegação Completa
- ✅ **Autenticação** - Login/cadastro real com Supabase Auth, sessão persistente, recuperação de senha
- ✅ **Dashboard** - Saudação, carrossel de sugestões, receitas mais acessadas
- ✅ **Lista de Receitas** - Busca, filtros por categoria e ocasião, favoritos
- ✅ **Detalhe da Receita** - Visualização completa com:
  - Seletor de porções (½x, 1x, 2x, campo livre) **FUNCIONAL**
  - Toggle Xícaras/Gramas **FUNCIONAL** (recalcula quantidades)
  - Abas de Ingredientes e Modo de Preparo
  - Observações e dicas
- ✅ **Modo Cozinhar** - Passo a passo com:
  - Timer funcional para passos com tempo
  - Barra de progresso
  - Navegação anterior/próximo
- ✅ **Adicionar Receita**:
  - Escolha entre Manual ou Por Foto
  - Fluxo de foto com loading simulado (2s)
  - Tela de revisão pré-preenchida
- ✅ **Conversor de Medidas** - Conversão funcional com tabela editável
- ✅ **Perfil** - Informações do usuário e estatísticas
- ✅ **Estado Vazio** - Tela quando não há receitas
- ✅ **Bottom Navigation** - Navegação entre seções principais

### Dados Mock
8 receitas brasileiras completas:
- Bolo de Cenoura com Cobertura
- Coxinha de Frango
- Pão de Queijo Mineiro
- Brigadeiro Gourmet
- Rabanada de Natal (sazonal)
- Canjica Cremosa (sazonal)
- Feijoada Completa
- Torta de Limão

Todas com ingredientes, passos detalhados, tempo de preparo e categorias/ocasiões.

## 🎨 Design

### Identidade Visual
- **Cor principal**: Verde suave `#4CAF7D`
- **Background**: Off-white `#FAFAF8`
- **Tipografia**: Inter (sans-serif moderna)
- **Cards**: Brancos com cantos arredondados (16-20px)
- **Sombras**: Suaves e discretas
- **Ícones**: Lucide React (estilo linha)

### Layout
- Frame de celular **390x844px** centralizado
- Fundo gradiente roxo ao redor do frame
- Design responsivo dentro do frame
- Microinterações e transições suaves

## 🚀 Como Executar

### 1. Configurar Supabase

1. Acesse [supabase.com](https://supabase.com) e crie um projeto
2. No dashboard do Supabase, vá em **SQL Editor**
3. Crie uma nova query e cole o conteúdo de `supabase/schema.sql`
4. Execute a query (isso criará todas as tabelas, RLS policies, seeds e triggers)
5. Em **Project Settings > API**, copie:
   - Project URL
   - anon/public key

### 2. Configurar variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto:

```env
VITE_SUPABASE_URL=sua_url_do_projeto
VITE_SUPABASE_ANON_KEY=sua_chave_anon
```

### 3. Rodar o projeto

```bash
# Instalar dependências
npm install

# Iniciar servidor de desenvolvimento
npm run dev

# Acessar no navegador
http://localhost:5173
```

### 4. (Opcional) Desabilitar confirmação de e-mail para testes

No dashboard do Supabase:
1. Vá em **Authentication > Providers > Email**
2. Desmarque **"Confirm email"**
3. Salve

Agora você pode criar contas e usar imediatamente sem verificar o e-mail.

## 📂 Estrutura do Projeto

```
src/
├── lib/
│   └── supabase.js             # Cliente Supabase configurado
├── hooks/
│   ├── useRecipes.js           # Hook para CRUD de receitas
│   ├── useCategories.js        # Hook para categorias e ocasiões
│   └── useStorage.js           # Hook para upload de fotos
├── pages/
│   ├── Login.jsx               # Autenticação (login/cadastro/recuperação)
│   ├── Dashboard.jsx           # Dashboard com receitas reais
│   ├── RecipeList.jsx          # Lista de receitas com busca e filtros
│   ├── RecipeDetail.jsx        # Detalhe com editar/deletar/favoritar
│   ├── CookingMode.jsx         # Modo cozinhar
│   ├── AddRecipe.jsx           # Escolha de método de adição
│   ├── AddRecipeManual.jsx     # Formulário completo de criação
│   ├── AddByPhoto.jsx          # Adicionar por foto (mock)
│   ├── MeasurementConverter.jsx # Conversor de medidas
│   ├── Profile.jsx             # Perfil do usuário (com logout)
│   └── EmptyState.jsx          # Estado vazio
├── components/
│   └── BottomNav.jsx           # Navegação inferior
├── styles/                      # Arquivos CSS de cada página
├── App.jsx                      # Componente principal + proteção de rotas
└── main.jsx                     # Entry point

supabase/
└── schema.sql                   # Schema completo do banco (tabelas + RLS + seeds + functions)

```

## 🔧 Tecnologias

- **React** 18
- **Vite** - Build tool
- **Supabase** - Backend completo:
  - Authentication (e-mail/senha, sessões)
  - PostgreSQL (banco relacional)
  - Row Level Security (RLS)
  - Storage (upload de fotos)
  - Functions (triggers automáticos)
- **Lucide React** - Ícones
- **CSS** - Estilização

## 📊 Banco de Dados

### Tabelas principais:
- **categorias** - Doces, Salgados, Massas, etc.
- **ocasioes** - Natal, Festa Junina, Aniversário, etc.
- **receitas** - Dados principais (título, tempo, foto, etc.)
- **ingredientes** - Lista de ingredientes por receita
- **passos** - Modo de preparo passo a passo
- **equivalencias** - Conversões xícara → gramas por usuário

### Segurança:
- **Row Level Security (RLS)** habilitado em todas as tabelas
- Usuários só acessam seus próprios dados
- Categorias e ocasiões são públicas (somente leitura)
- Trigger automático cria equivalências padrão para novos usuários

## ✅ Status de Implementação

### Fase 1 - Autenticação ✅ COMPLETO
- ✅ Login com e-mail/senha
- ✅ Cadastro de novos usuários
- ✅ Recuperação de senha
- ✅ Sessão persistente
- ✅ Proteção de rotas
- ✅ Logout funcional
- ✅ Mensagens de erro em PT-BR

### Fase 2 - CRUD de Receitas ✅ COMPLETO
- ✅ Listar receitas do usuário (dashboard e lista)
- ✅ Criar nova receita (formulário completo)
- ✅ Excluir receita com confirmação
- ✅ Toggle de favorita funcional
- ✅ Upload de fotos para Supabase Storage
- ✅ Busca e filtros por categoria/ocasião
- ✅ Contador de acessos (receitas mais vistas)
- ✅ Seletor de porções funcional (½x, 1x, 2x, livre)
- ✅ Modo cozinhar com timer
- ✅ Estados vazios (sem receitas)

### Fase 3 - Recursos Avançados ✅ COMPLETO
- ✅ Edição completa de receitas (formulário pré-preenchido)
- ✅ Conversor de medidas com equivalências do Supabase
- ✅ Adicionar/editar/deletar equivalências personalizadas
- ✅ Estatísticas reais no perfil (receitas, favoritas, acessos)
- ✅ PWA instalável (manifest + service worker)
- ✅ Cache básico para performance
- ✅ Meta tags para iOS e Android

### 🚀 Funcionalidades Opcionais (Não Implementadas)
- ⏸️ OCR/IA para transcrição de fotos (requer API externa)
- ⏸️ Compartilhamento de receitas entre usuários
- ⏸️ Modo offline completo com sincronização
- ⏸️ Notificações push

---

## 🎉 Status Final

**APP 100% FUNCIONAL E PRONTO PARA USO!** 🚀

✅ Backend completo com Supabase
✅ Autenticação e segurança (RLS)
✅ CRUD completo de receitas
✅ Upload de fotos
✅ Conversor de medidas personalizado
✅ Estatísticas em tempo real
✅ Instalável como PWA
✅ Cache para performance
