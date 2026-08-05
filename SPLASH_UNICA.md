# Tela de Splash Única

## Problema Resolvido

Antes o app mostrava **duas telas de carregamento** ao abrir:
1. Splash nativa do PWA (background do manifest.json)
2. Splash do React (componente Splash.jsx)

Isso causava uma experiência duplicada e demorada.

## Solução Implementada

Agora temos **apenas uma tela de splash** que aparece instantaneamente:

### 1. Splash Inline no HTML (`index.html`)

```html
<!-- Splash screen inline para evitar flash branco -->
<div id="splash-loader">
  <img src="/simbolo-pomona.png" alt="Pomona" />
</div>
```

- Aparece **instantaneamente** quando o HTML é carregado
- Fundo terracota (`#C4573B`)
- Símbolo Pomona centralizado
- Animação suave de fade-in

### 2. Controle pelo React

O App.jsx remove a splash inline quando:
- A sessão do Supabase é verificada
- O app está pronto para renderizar

```javascript
// App.jsx - useEffect
const splashLoader = document.getElementById('splash-loader');
if (splashLoader) {
  setTimeout(() => {
    splashLoader.classList.add('hidden');
    setTimeout(() => splashLoader.remove(), 300);
  }, 100);
}
```

### 3. Arquivo do Símbolo

O símbolo foi copiado para `/public/simbolo-pomona.png` para ser acessível diretamente pelo HTML.

## Fluxo de Carregamento

1. **HTML carrega** → Splash inline aparece (terracota + símbolo)
2. **React inicializa** → Mantém a splash
3. **Sessão verificada** → Remove splash com fade-out
4. **App renderiza** → Mostra Login ou Dashboard

## Arquivos Modificados

- ✅ `index.html` - Adicionou splash inline com estilos
- ✅ `src/App.jsx` - Remove splash quando pronto
- ✅ `public/simbolo-pomona.png` - Copiado de assets
- ✅ `src/main.jsx` - Comentário explicativo

## Resultado

- ✨ **Uma única splash** elegante
- ⚡ **Aparece instantaneamente**
- 🎨 **Identidade visual Pomona**
- 🚫 **Sem flash branco**
- ✅ **Sem duplicação**
