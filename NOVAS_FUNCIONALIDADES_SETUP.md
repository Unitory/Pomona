# 🆕 Configuração: Autocomplete de Ingredientes + Adicionar por Foto

Duas funcionalidades foram implementadas e precisam de uma configuração rápida no Supabase antes de funcionar.

## 1️⃣ Autocomplete de Ingredientes

Já está pronto — não precisa de nenhuma chave externa. Só falta rodar o SQL:

1. Vá em **SQL Editor** no dashboard do Supabase.
2. Abra `supabase/schema.sql` (foi atualizado com uma nova tabela `ingredientes_catalogo` já populada com 200+ ingredientes).
3. Cole todo o conteúdo e clique em **Run**. É seguro rodar de novo mesmo se você já rodou antes — todo o arquivo agora é idempotente (não vai dar erro de "policy already exists" nem duplicar ingredientes).
4. Pronto. Ao digitar 2+ letras no campo "Nome do ingrediente" (em Nova Receita ou Editar Receita), vão aparecer sugestões automaticamente.

Se quiser adicionar mais ingredientes depois, é só inserir na tabela `ingredientes_catalogo` (colunas `nome` e `unidade_padrao`).

## 2️⃣ Adicionar Receita por Foto (IA)

Essa funcionalidade chama a API do **Google Gemini** para ler a foto e transcrever a receita. Foi escolhido o Gemini porque ele tem um tier gratuito permanente (com limite diário de uso, sem cartão de crédito) — diferente da Anthropic e da OpenAI, que hoje só dão um crédito único e pequeno para contas novas. A chamada acontece numa **Edge Function** do Supabase (não no app), então sua API key nunca fica exposta no celular do usuário.

### Passo 1: Instalar a Supabase CLI (se ainda não tiver)

```bash
npm install -g supabase
```

### Passo 2: Fazer login e linkar o projeto

```bash
supabase login
supabase link --project-ref rluabtmhoqvgtsaczflv
```

(O `project-ref` é o trecho antes de `.supabase.co` na sua URL: `rluabtmhoqvgtsaczflv`.)

### Passo 3: Conseguir uma API key do Gemini (gratuita)

1. Acesse [aistudio.google.com/apikey](https://aistudio.google.com/apikey) (Google AI Studio).
2. Faça login com sua conta Google e clique em **Create API key**.
3. Copie a chave gerada.

### Passo 4: Configurar a chave como secret no Supabase

```bash
supabase secrets set GEMINI_API_KEY=sua-chave-aqui
```

### Passo 5: Fazer o deploy da function

```bash
supabase functions deploy transcribe-recipe
```

### Alternativa sem CLI (via Dashboard)

Se preferir não instalar a CLI:
1. No dashboard, vá em **Edge Functions** → **Deploy a new function**.
2. Nomeie como `transcribe-recipe` e cole o conteúdo de `supabase/functions/transcribe-recipe/index.ts`.
3. Em **Edge Functions** → **Secrets**, adicione `GEMINI_API_KEY` com sua chave.

### Testando

1. No app, vá em **Adicionar Receita** → **Adicionar por Foto**.
2. Tire ou envie uma foto de uma receita (impressa, manuscrita ou de livro).
3. Em alguns segundos, a tela de revisão abre com os campos preenchidos automaticamente — título, tempo, rendimento, ingredientes e modo de preparo.
4. Tudo é editável antes de salvar: corrija o que a IA errou, adicione o que faltou, e clique em **Salvar Receita**.

### Limites do plano gratuito

A function usa o modelo `gemini-2.5-flash`, que no tier gratuito permite **10 requisições por minuto e 250 por dia** — bem confortável para um app de uso pessoal ou pequeno grupo de usuários. Se um dia isso não for suficiente, duas opções:

- Trocar para `gemini-2.5-flash-lite` no arquivo `index.ts` (linha `GEMINI_MODEL`): sobe para 15 req/min e 1.000 req/dia, com leitura um pouco menos precisa em letra manuscrita difícil.
- Ativar faturamento na conta Google Cloud para sair do tier gratuito.

Se o limite diário for atingido, o app mostra uma mensagem pedindo para tentar novamente mais tarde (a function trata isso automaticamente).

### Troubleshooting

**"GEMINI_API_KEY não configurada"**: rode o Passo 4 novamente e confirme com `supabase secrets list`.

**"Limite gratuito diário do Gemini atingido"**: espere o dia seguinte (o limite reseta) ou considere trocar para `gemini-2.5-flash-lite`.

**Erro 401/403 ao invocar a function**: verifique se o usuário está logado no app (a function exige um usuário autenticado, igual às outras chamadas ao Supabase).

**A IA lê errado alguns itens**: normal em fotos com letra manuscrita difícil ou baixa qualidade — é por isso que a tela de revisão é sempre editável antes de salvar.
