# 🔑 Como Pegar as Chaves Corretas do Supabase

## 1. Acesse:
https://supabase.com/dashboard/project/rluabtmhoqvgtsaczflv/settings/api

## 2. Copie esses 2 valores:

### VITE_SUPABASE_URL
Na seção "Project URL", copie:
```
https://rluabtmhoqvgtsaczflv.supabase.co
```
(sem /rest/v1/ no final!)

### VITE_SUPABASE_ANON_KEY
Na seção "Project API keys", procure por "anon / public"

Clique no ícone de **copiar** 📋 ao lado da chave.

A chave deve começar com: `eyJhbGci...` e ter ~300 caracteres.

---

## 3. Atualize no Vercel:

https://vercel.com/unitory/pomona/settings/environment-variables

### Editar VITE_SUPABASE_URL:
1. Encontre a variável
2. Clique nos 3 pontinhos → Edit
3. Cole: `https://rluabtmhoqvgtsaczflv.supabase.co`
4. Save

### Editar VITE_SUPABASE_ANON_KEY:
1. Encontre a variável
2. Clique nos 3 pontinhos → Edit
3. Cole a chave que copiou (eyJ...)
4. Save

---

## 4. Redeploy:
1. Vá em Deployments
2. Clique nos 3 pontinhos do último deploy
3. Redeploy
4. Aguarde 2 minutos

---

## 5. Testar:
Abra: https://pomona-one.vercel.app
Limpe o cache (Ctrl+Shift+R)
Tente fazer login!

---

## ⚠️ IMPORTANTE:
- NÃO use a chave "service_role" - ela é secreta!
- Use APENAS a chave "anon / public"
- A URL NÃO deve ter /rest/v1/ no final
