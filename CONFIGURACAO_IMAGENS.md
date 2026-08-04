# Configuração de Bancos de Imagens

Este aplicativo permite buscar imagens gratuitas de bancos de imagens como **Unsplash** e **Pexels** ao criar receitas.

## 📸 Como Configurar

### 1. Unsplash API (Recomendado)

**Unsplash** oferece imagens de alta qualidade gratuitamente.

#### Passos:

1. Acesse [https://unsplash.com/developers](https://unsplash.com/developers)
2. Clique em **"Register as a developer"**
3. Crie uma conta (se ainda não tiver)
4. Vá para **"Your apps"** e clique em **"New Application"**
5. Aceite os termos de uso
6. Dê um nome ao app (ex: "App Receitas")
7. Copie a **Access Key** que aparece

#### Adicione ao `.env`:

```env
VITE_UNSPLASH_ACCESS_KEY=sua_access_key_aqui
```

**Limites gratuitos:**
- 50 requisições por hora
- Perfeito para uso pessoal

---

### 2. Pexels API

**Pexels** também oferece imagens gratuitas e de qualidade.

#### Passos:

1. Acesse [https://www.pexels.com/api/](https://www.pexels.com/api/)
2. Clique em **"Get Started"**
3. Crie uma conta
4. Acesse seu perfil → **API** → **Your API Key**
5. Copie a chave

#### Adicione ao `.env`:

```env
VITE_PEXELS_API_KEY=sua_api_key_aqui
```

**Limites gratuitos:**
- 200 requisições por hora
- Muito bom para projetos pessoais

---

## ✅ Verificar Configuração

Após adicionar as chaves no arquivo `.env`, reinicie o servidor de desenvolvimento:

```bash
npm run dev
```

Agora, ao criar uma receita:
1. Clique no botão **"Buscar Imagem"**
2. Digite um termo (ex: "bolo", "pizza")
3. Escolha entre Unsplash ou Pexels
4. Selecione a imagem desejada

---

## 🔒 Segurança

- **Nunca** compartilhe suas chaves de API
- O arquivo `.env` está no `.gitignore` e não será commitado
- Use apenas em aplicações pessoais ou com domínios autorizados

---

## 🆓 Alternativa Sem API

Se você não quiser configurar APIs, ainda pode:
- **Fazer upload** de suas próprias fotos
- As imagens serão armazenadas no Supabase Storage

---

## 📚 Documentação Oficial

- [Unsplash API Docs](https://unsplash.com/documentation)
- [Pexels API Docs](https://www.pexels.com/api/documentation/)
