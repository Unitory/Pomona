# 📱 Setup de Ícones PWA

## Opção 1: Usando uma Ferramenta Online (Mais Fácil)

1. Acesse: https://realfavicongenerator.net/
2. Faça upload do arquivo `public/icon.svg`
3. Configure:
   - **iOS**: use o ícone padrão
   - **Android**: use o ícone padrão
   - **Path**: `/`
4. Clique em **Generate your Favicons and HTML code**
5. Baixe o pacote gerado
6. Extraia os arquivos na pasta `public/`:
   - `icon-192.png`
   - `icon-512.png`
   - `apple-touch-icon.png`
   - `favicon.ico`

## Opção 2: Usando ImageMagick (Linha de Comando)

Se você tem ImageMagick instalado:

```bash
# Instalar ImageMagick (se necessário)
# Windows: choco install imagemagick
# Mac: brew install imagemagick
# Linux: sudo apt-get install imagemagick

# Converter SVG para PNG em diferentes tamanhos
convert public/icon.svg -resize 192x192 public/icon-192.png
convert public/icon.svg -resize 512x512 public/icon-512.png
convert public/icon.svg -resize 180x180 public/apple-touch-icon.png
convert public/icon.svg -resize 32x32 public/favicon.ico
```

## Opção 3: Usar Placeholders Temporários

Por enquanto, você pode usar emojis como ícones:

1. Crie um arquivo HTML simples com um emoji grande
2. Tire um screenshot
3. Salve como PNG nos tamanhos necessários

Ou use ícones temporários de: https://via.placeholder.com/

```bash
# Baixar placeholders (exemplo com curl)
curl https://via.placeholder.com/192/4CAF7D/FFFFFF?text=R -o public/icon-192.png
curl https://via.placeholder.com/512/4CAF7D/FFFFFF?text=R -o public/icon-512.png
```

## Verificar se Funcionou

Depois de gerar os ícones:

1. Rode o app: `npm run dev`
2. Abra no navegador
3. Abra o DevTools (F12)
4. Vá em **Application** > **Manifest**
5. Verifique se o manifest foi carregado e os ícones aparecem

## Instalar como PWA

### Desktop (Chrome/Edge):
1. Abra o app
2. Clique no ícone de instalação na barra de endereço
3. Ou vá em Menu (⋮) > **Instalar app-receitas**

### Mobile (Android):
1. Abra no Chrome
2. Menu (⋮) > **Adicionar à tela inicial**

### iOS (Safari):
1. Abra no Safari
2. Toque no ícone de compartilhar
3. **Adicionar à Tela de Início**

## Testado e Funcionando

- [ ] Manifest carrega sem erros
- [ ] Ícones aparecem no DevTools > Application > Manifest
- [ ] App pode ser instalado no desktop
- [ ] App pode ser adicionado à tela inicial no mobile
- [ ] Service Worker registra corretamente (Console deve mostrar "SW registered")

---

**Nota**: Os ícones são opcionais para desenvolvimento. O PWA funciona sem eles, mas o navegador mostrará um ícone genérico.
