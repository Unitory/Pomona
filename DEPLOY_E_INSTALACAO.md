# 📱 Como Instalar o App no Smartphone

## 🎯 Opções de Deploy

Seu app é um **PWA (Progressive Web App)**, então você tem várias opções gratuitas para colocá-lo online:

### 1️⃣ **Vercel** (Recomendado - GRATUITO) ⭐

**Por quê?**
- ✅ Gratuito para sempre
- ✅ Deploy automático a cada commit no GitHub
- ✅ HTTPS automático
- ✅ CDN global (super rápido)
- ✅ Fácil de configurar

**Como fazer:**

1. **Criar conta no Vercel**
   - Acesse: https://vercel.com/signup
   - Faça login com GitHub

2. **Subir o código no GitHub**
   ```bash
   # No terminal do projeto
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/seu-usuario/app-receitas.git
   git push -u origin main
   ```

3. **Conectar ao Vercel**
   - No Vercel, clique em "Add New Project"
   - Selecione seu repositório `app-receitas`
   - Configure:
     - Framework Preset: **Vite**
     - Build Command: `npm run build`
     - Output Directory: `dist`

4. **Adicionar variáveis de ambiente**
   - Em "Environment Variables", adicione:
   ```
   VITE_SUPABASE_URL=https://rluabtmhoqvgtsaczflv.supabase.co
   VITE_SUPABASE_ANON_KEY=sb_publishable_WsMoOowjnJHE9ZICBloCow_EexPFH1U
   VITE_GEMINI_API_KEY=SUA_CHAVE_GEMINI_AQUI
   VITE_UNSPLASH_ACCESS_KEY=ZRfnb8yOfLZSHqwyVTfJIOwvK_wxvKeVXRMQ1LSBMH8
   VITE_PEXELS_API_KEY=uZEuSyLZVFpY1ny1VXD6OB6BHnXhjSuzNP64v8XgMrBQCuQC6BMtwL1j
   ```

5. **Deploy!**
   - Clique em "Deploy"
   - Aguarde ~2 minutos
   - Seu app estará no ar em: `https://app-receitas.vercel.app`

---

### 2️⃣ **Netlify** (Alternativa - GRATUITO)

**Como fazer:**

1. **Criar conta**: https://app.netlify.com/signup
2. **Arrastar e soltar**:
   - Build local: `npm run build`
   - Arraste a pasta `dist` para o Netlify
3. **Ou conectar GitHub** (igual ao Vercel)

---

### 3️⃣ **GitHub Pages** (GRATUITO)

**Como fazer:**

1. Instalar gh-pages:
   ```bash
   npm install --save-dev gh-pages
   ```

2. Adicionar scripts no `package.json`:
   ```json
   "scripts": {
     "predeploy": "npm run build",
     "deploy": "gh-pages -d dist"
   }
   ```

3. Configurar base no `vite.config.js`:
   ```javascript
   export default defineConfig({
     base: '/app-receitas/',
     // ...
   })
   ```

4. Deploy:
   ```bash
   npm run deploy
   ```

5. Habilitar Pages nas configurações do repo

---

## 📱 Como Instalar no Smartphone

### Android (Chrome/Edge)

1. **Abra o link do app** no Chrome
   - Ex: `https://app-receitas.vercel.app`

2. **Clique nos 3 pontinhos** (menu)

3. **Selecione "Adicionar à tela inicial"** ou "Instalar app"

4. **Pronto!** O ícone aparece na tela inicial como um app nativo

### iPhone (Safari)

1. **Abra o link** no Safari

2. **Toque no ícone de compartilhar** (quadrado com seta)

3. **Role para baixo** e toque em **"Adicionar à Tela de Início"**

4. **Confirme** e pronto!

---

## 🔧 Checklist Pré-Deploy

Antes de fazer o deploy, verifique:

### ✅ Variáveis de Ambiente
- [ ] Todas as variáveis `VITE_*` configuradas
- [ ] Supabase URL e keys corretas
- [ ] Chaves de API (Gemini, Unsplash, Pexels)

### ✅ Edge Functions
- [ ] `transcribe-recipe` deployada no Supabase
- [ ] Secret `GEMINI_API_KEY` configurado no Supabase

### ✅ Banco de Dados
- [ ] Schema aplicado (tabelas criadas)
- [ ] RLS (Row Level Security) configurado
- [ ] Storage configurado

### ✅ PWA
- [ ] `manifest.json` configurado ✅
- [ ] Ícones 192x192 e 512x512 criados
- [ ] Service Worker (se houver)

---

## 🎨 Criar Ícones do App

Você precisa criar 2 ícones:

### Opção 1: Online (Rápido)
1. Acesse: https://realfavicongenerator.net/
2. Faça upload de uma logo/imagem
3. Baixe os ícones gerados
4. Coloque em `public/icon-192.png` e `public/icon-512.png`

### Opção 2: Canva (Personalizado)
1. Crie um design 512x512px no Canva
2. Exporte como PNG
3. Use uma ferramenta para redimensionar para 192x192
4. Salve ambos em `public/`

---

## 🚀 Deploy Passo a Passo (Vercel)

### Passo 1: Preparar o código

```bash
# Certifique-se que tudo está funcionando localmente
npm run dev

# Build de produção (teste)
npm run build
npm run preview
```

### Passo 2: GitHub

```bash
# Criar repositório no GitHub
# Depois no terminal:

git init
git add .
git commit -m "Deploy inicial"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/app-receitas.git
git push -u origin main
```

### Passo 3: Vercel

1. Login em https://vercel.com
2. "Add New Project"
3. Importar do GitHub
4. Configurar variáveis de ambiente
5. Deploy!

### Passo 4: Testar

1. Abra a URL gerada (ex: `app-receitas.vercel.app`)
2. Teste todas as funcionalidades:
   - Login/Cadastro
   - Adicionar receita
   - Buscar imagens
   - Transcrever por foto
   - Converter unidades
3. Instale no celular
4. Teste offline (PWA funciona offline!)

---

## 🔒 Segurança

### Variáveis de Ambiente
- ✅ Nunca commite o `.env` (já está no `.gitignore`)
- ✅ Configure as variáveis direto no Vercel/Netlify
- ✅ Rotacione chaves periodicamente

### CORS
- ✅ Configure URLs permitidas no Supabase
- ✅ Edge Functions já têm CORS configurado

### RLS (Row Level Security)
- ✅ Ative no Supabase para proteger dados
- ✅ Só usuários autenticados acessam suas receitas

---

## 📊 Monitoramento

### Vercel Analytics (Grátis)
- Habilite nas configurações do projeto
- Veja quantos acessos, de onde, etc.

### Supabase Logs
- Monitore Edge Functions
- Veja erros em tempo real

---

## 🆘 Problemas Comuns

### "Failed to load resource" ao fazer login
**Solução:** Adicione a URL do Vercel nas URLs permitidas do Supabase
- Vá em: Authentication → URL Configuration
- Adicione: `https://app-receitas.vercel.app`

### Imagens não carregam (Unsplash/Pexels)
**Solução:** Verifique se as variáveis de ambiente estão corretas no Vercel

### Edge Function não funciona
**Solução:** 
1. Verifique se está deployada: `supabase functions list`
2. Veja os logs: `supabase functions logs transcribe-recipe`

---

## 📱 Resultado Final

Após o deploy, você terá:

1. ✅ **URL pública**: `https://app-receitas.vercel.app`
2. ✅ **App instalável** no Android e iPhone
3. ✅ **Funciona offline** (PWA)
4. ✅ **HTTPS automático** (seguro)
5. ✅ **Atualizações automáticas** (a cada commit)

---

## 🎉 Compartilhar com Amigos

Depois do deploy, compartilhe:
- Link direto: `https://app-receitas.vercel.app`
- QR Code (gere em: https://www.qr-code-generator.com/)
- Ou diga: "Adicione à tela inicial!" 📱

---

**Dica:** Comece com Vercel - é o mais fácil e rápido! 🚀
