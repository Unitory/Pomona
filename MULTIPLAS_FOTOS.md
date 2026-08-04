# 📸 Funcionalidade: Múltiplas Fotos para Transcrição

## ✨ O que mudou?

Agora você pode enviar **até 5 fotos** ao adicionar uma receita por foto! Isso torna a transcrição muito mais completa e precisa.

## 🎯 Como usar?

### 1. Adicionar por Foto

1. Vá em **"Adicionar Receita"** → **"Por Foto"**
2. Clique em **"Tirar Fotos"** ou **"Escolher da Galeria"**
3. **Selecione múltiplas fotos:**
   - 📋 Foto 1: Lista de ingredientes
   - 👨‍🍳 Foto 2: Modo de preparo (parte 1)
   - 👨‍🍳 Foto 3: Modo de preparo (parte 2)
   - ℹ️ Foto 4: Informações extras
   - 🖼️ Foto 5: Foto final do prato

4. O app processará **todas as fotos juntas** e combinará as informações em uma única receita

### 2. Tela de Revisão

Após o processamento:

- ✅ Todas as fotos aparecem em miniatura
- ✅ Clique em qualquer foto para defini-la como **foto principal** (será salva na receita)
- ✅ Pode remover fotos clicando no **X**
- ✅ Pode substituir por uma imagem do banco clicando em **"Buscar Imagem"**

## 🔧 Como funciona?

### Frontend ([AddByPhoto.jsx](src/pages/AddByPhoto.jsx))

```javascript
// Inputs agora aceitam múltiplas fotos
<input type="file" accept="image/*" multiple />

// Estado armazena arrays
const [photoFiles, setPhotoFiles] = useState([]);
const [photoPreviews, setPhotoPreviews] = useState([]);
const [selectedPhotoForRecipe, setSelectedPhotoForRecipe] = useState(0);
```

### Backend ([supabase/functions/transcribe-recipe](supabase/functions/transcribe-recipe/index.ts))

A Edge Function foi atualizada para:

1. **Aceitar múltiplas imagens** no formato:
   ```json
   {
     "images": [
       { "image": "data:image/jpeg;base64,...", "mediaType": "image/jpeg" },
       { "image": "data:image/jpeg;base64,...", "mediaType": "image/jpeg" }
     ]
   }
   ```

2. **Enviar todas para o Gemini de uma vez:**
   - O Gemini processa todas as imagens simultaneamente
   - Combina as informações em um único JSON estruturado
   - Retorna uma receita completa com todos os dados

3. **Manter compatibilidade** com o formato antigo (1 imagem):
   ```json
   {
     "image": "data:image/jpeg;base64,...",
     "mediaType": "image/jpeg"
   }
   ```

## 📝 Benefícios

### ✅ Antes (1 foto):
- Limitado ao que cabia em uma única foto
- Fotos pequenas ou com muito texto eram difíceis de ler
- Receitas longas ficavam incompletas

### 🎉 Agora (até 5 fotos):
- **Ingredientes em uma foto**, modo de preparo em outra
- Receitas completas mesmo em livros pequenos
- Melhor precisão na transcrição
- Escolha qual foto será a capa da receita

## 🚀 Próximos Passos

Para usar essa funcionalidade, você precisa:

1. **Fazer deploy da Edge Function atualizada:**
   ```bash
   supabase functions deploy transcribe-recipe
   ```

2. **Testar no app:**
   - Abra http://localhost:5174/
   - Vá em "Adicionar por Foto"
   - Selecione múltiplas fotos
   - Veja a mágica acontecer! ✨

## 💡 Dicas de Uso

- 📷 **Tire fotos nítidas** com boa iluminação
- 📐 **Centralize o texto** na foto
- 🔢 **Organize as fotos** na ordem lógica (ingredientes → preparo)
- 🎨 **Escolha a melhor foto** como principal na tela de revisão

---

**Nota:** A Edge Function do Gemini combina automaticamente as informações de todas as fotos em uma única receita estruturada! 🤖
