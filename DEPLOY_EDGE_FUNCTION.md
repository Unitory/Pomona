# 🚀 Deploy da Edge Function - Passo a Passo

## ❌ Problema Atual
A função de transcrever está falhando porque a Edge Function não foi deployada no Supabase.

## ✅ Solução - Execute os comandos abaixo:

### 1️⃣ Fazer login no Supabase CLI

```bash
supabase login
```

**O que vai acontecer:**
- Abrirá uma página no navegador
- Faça login com sua conta Supabase
- Autorize o CLI

---

### 2️⃣ Linkar o projeto local ao projeto remoto

```bash
supabase link --project-ref rluabtmhoqvgtsaczflv
```

**Quando pedir a senha do banco de dados:**
- Use a senha que você definiu ao criar o projeto no Supabase
- Se não lembrar, vá em: https://supabase.com/dashboard/project/rluabtmhoqvgtsaczflv/settings/database
- Clique em "Reset Database Password"

---

### 3️⃣ Configurar a chave da API do Gemini como secret

```bash
supabase secrets set GEMINI_API_KEY=SUA_CHAVE_GEMINI_AQUI
```

**Importante:**
- Esta chave fica armazenada de forma segura no Supabase
- Não é exposta no código frontend
- A Edge Function acessa via `Deno.env.get('GEMINI_API_KEY')`

---

### 4️⃣ Fazer deploy da Edge Function

```bash
supabase functions deploy transcribe-recipe
```

**O que vai acontecer:**
- Faz upload do código em `supabase/functions/transcribe-recipe/index.ts`
- Cria a função no Supabase remoto
- Retorna a URL da função

---

### 5️⃣ Verificar se funcionou

```bash
supabase functions list
```

**Você deve ver:**
```
┌────────────────────┬─────────┬─────────────┐
│ NAME               │ VERSION │ CREATED AT  │
├────────────────────┼─────────┼─────────────┤
│ transcribe-recipe  │ 1       │ 2025-...    │
└────────────────────┴─────────┴─────────────┘
```

---

## 🧪 Testar no App

Depois do deploy:

1. Abra http://localhost:5174/
2. Vá em **"Adicionar Receita"** → **"Por Foto"**
3. Tire/escolha uma foto de uma receita
4. Aguarde o processamento
5. Veja a receita transcrita! ✨

---

## ❓ Problemas Comuns

### "Database password not found"
**Solução:** Reset a senha do banco:
1. Vá em https://supabase.com/dashboard/project/rluabtmhoqvgtsaczflv/settings/database
2. Clique em "Reset Database Password"
3. Guarde a nova senha
4. Tente novamente o comando `supabase link`

### "GEMINI_API_KEY não configurada"
**Solução:** Execute novamente o passo 3:
```bash
supabase secrets set GEMINI_API_KEY=SUA_CHAVE_GEMINI_AQUI
```

### "Failed to send a request to the Edge Function"
**Solução:** Verifique se:
1. A função foi deployada: `supabase functions list`
2. A chave está configurada: `supabase secrets list`
3. O projeto está linkado corretamente

---

## 📝 Verificar Logs (se der erro)

Para ver os logs da função em tempo real:

```bash
supabase functions logs transcribe-recipe --follow
```

Isso mostra erros detalhados caso algo falhe durante a execução.

---

## 🎯 Resumo dos Comandos

Execute na ordem:

```bash
# 1. Login
supabase login

# 2. Linkar projeto
supabase link --project-ref rluabtmhoqvgtsaczflv

# 3. Configurar secret
supabase secrets set GEMINI_API_KEY=SUA_CHAVE_GEMINI_AQUI

# 4. Deploy
supabase functions deploy transcribe-recipe

# 5. Verificar
supabase functions list
```

**Pronto!** A função de transcrever deve funcionar perfeitamente! 🚀
