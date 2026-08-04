# 🔧 Resolver Tela Branca no Deploy

## 🔍 Diagnóstico Rápido

### 1. Verificar Console do Navegador

**No celular ou computador:**
1. Abra o app deployado
2. Pressione **F12** (computador) ou **Inspecionar** (celular Chrome)
3. Vá na aba **Console**
4. Veja se há erros em **vermelho**

**Erros comuns:**
- ❌ `Failed to fetch` → Problema de CORS/Supabase
- ❌ `Uncaught ReferenceError` → Variável de ambiente faltando
- ❌ `404` → Problema de roteamento

---

## ✅ Soluções

### Solução 1: Verificar Variáveis de Ambiente no Vercel

1. Vá em: https://vercel.com/unitory/pomona/settings/environment-variables
2. Verifique se **TODAS** as variáveis estão lá:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_GEMINI_API_KEY`
   - `VITE_UNSPLASH_ACCESS_KEY`
   - `VITE_PEXELS_API_KEY`

3. Se alguma estiver faltando, adicione e **faça redeploy**:
   - Vá em **Deployments**
   - Clique nos **3 pontinhos** do último deploy
   - Clique em **"Redeploy"**

---

### Solução 2: Configurar URLs no Supabase

**Problema:** Supabase bloqueia requisições de URLs não autorizadas

**Solução:**

1. Vá em: https://supabase.com/dashboard/project/rluabtmhoqvgtsaczflv/auth/url-configuration

2. Em **"Site URL"**, coloque:
   ```
   https://SEU-APP.vercel.app
   ```

3. Em **"Redirect URLs"**, adicione:
   ```
   https://SEU-APP.vercel.app/**
   http://localhost:5174/**
   ```

4. Salve e teste novamente

---

### Solução 3: Verificar Build Logs do Vercel

1. Vá em: https://vercel.com/unitory/pomona
2. Clique no último deployment
3. Clique em **"Building"**
4. Procure por erros (linhas vermelhas)

**Se houver erro de build:**
- Teste localmente: `npm run build`
- Veja o erro e corrija
- Faça commit e push novamente

---

### Solução 4: Adicionar arquivo vercel.json

Às vezes o Vercel precisa de configuração extra para SPAs (Single Page Apps).

**Crie o arquivo:** `vercel.json` na raiz do projeto

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

**Depois:**
```bash
git add vercel.json
git commit -m "Adicionar vercel.json para SPA routing"
git push
```

O Vercel fará redeploy automaticamente.

---

### Solução 5: Verificar se o Build está Correto

**Teste localmente antes de deployar:**

```bash
# Build de produção
npm run build

# Testar o build
npm run preview
```

Se funcionar localmente mas não no Vercel, o problema é de configuração.

---

## 🆘 Checklist Completo

- [ ] Variáveis de ambiente configuradas no Vercel
- [ ] URLs autorizadas no Supabase
- [ ] Build sem erros (localmente e no Vercel)
- [ ] `vercel.json` criado
- [ ] Console do navegador sem erros

---

## 📞 Debug Avançado

### Ver Logs em Tempo Real

No terminal:
```bash
vercel logs --follow
```

### Testar Deploy Local

```bash
vercel dev
```

Isso roda o ambiente do Vercel localmente para debugar.

---

## 🎯 Passo a Passo (Rápido)

**Execute na ordem:**

1. **Criar vercel.json**
2. **Verificar variáveis** no dashboard do Vercel
3. **Configurar URLs** no Supabase
4. **Redeploy** no Vercel
5. **Limpar cache** do navegador (Ctrl+Shift+R)
6. **Testar** novamente

---

## 💡 Se nada funcionar

Me mande:
1. Screenshot do console (F12 → Console)
2. URL do app deployado
3. Screenshot dos logs de build do Vercel

Vou te ajudar a resolver! 🚀
