# 🚀 Guia Rápido - Deploy em 5 Minutos

## Opção 1: Vercel (Mais Fácil) ⭐

### 1. Crie uma conta
👉 https://vercel.com/signup (use GitHub)

### 2. Suba o código no GitHub
```bash
git init
git add .
git commit -m "Deploy inicial"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/app-receitas.git
git push -u origin main
```

### 3. No Vercel
1. Clique em **"Add New Project"**
2. Selecione o repositório `app-receitas`
3. Configure:
   - Framework: **Vite**
   - Build Command: `npm run build`
   - Output Directory: `dist`

### 4. Adicione as Variáveis de Ambiente
Clique em **"Environment Variables"** e cole:

```
VITE_SUPABASE_URL=https://rluabtmhoqvgtsaczflv.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_WsMoOowjnJHE9ZICBloCow_EexPFH1U
VITE_GEMINI_API_KEY=SUA_CHAVE_GEMINI_AQUI
VITE_UNSPLASH_ACCESS_KEY=ZRfnb8yOfLZSHqwyVTfJIOwvK_wxvKeVXRMQ1LSBMH8
VITE_PEXELS_API_KEY=uZEuSyLZVFpY1ny1VXD6OB6BHnXhjSuzNP64v8XgMrBQCuQC6BMtwL1j
```

### 5. Deploy!
Clique em **"Deploy"** e aguarde ~2 minutos.

### 6. Configurar Supabase
No painel do Supabase:
1. Vá em **Authentication** → **URL Configuration**
2. Em **"Site URL"**, adicione: `https://SEU-APP.vercel.app`
3. Em **"Redirect URLs"**, adicione: `https://SEU-APP.vercel.app/**`

---

## 📱 Instalar no Celular

### Android
1. Abra `https://SEU-APP.vercel.app` no Chrome
2. Menu (⋮) → **"Adicionar à tela inicial"**
3. Pronto! ✨

### iPhone
1. Abra no Safari
2. Compartilhar (□↑) → **"Adicionar à Tela de Início"**
3. Pronto! ✨

---

## ✅ Checklist Final

Antes de compartilhar com outras pessoas:

- [ ] App abre sem erros
- [ ] Consegue fazer login/cadastro
- [ ] Consegue criar receita
- [ ] Buscar imagens funciona
- [ ] Transcrever por foto funciona
- [ ] Instala no celular como PWA

---

## 🔄 Atualizar o App

Depois do primeiro deploy, é automático:

```bash
git add .
git commit -m "Nova funcionalidade"
git push
```

O Vercel detecta e faz deploy automaticamente! 🎉

---

## 🆘 Problemas?

### Erro ao fazer login
**Solução:** Adicione a URL do Vercel no Supabase (passo 6 acima)

### Edge Function não funciona
**Solução:** 
```bash
supabase functions deploy transcribe-recipe --project-ref rluabtmhoqvgtsaczflv
```

### Build falhou
**Solução:** Teste localmente primeiro:
```bash
npm run build
npm run preview
```

---

**Dica:** Salve a URL gerada pelo Vercel para compartilhar! 🔗
