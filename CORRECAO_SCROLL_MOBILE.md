# Correção de Scroll no Mobile

## Problema Identificado

O app não estava permitindo scroll no mobile (arrastar o dedo para rolar a tela).

## Estrutura de Scroll Implementada

### 1. Container Principal (index.css)
```css
html, body {
  overflow: hidden;
  position: fixed;
  height: 100%;
}

#root {
  position: fixed;
  height: 100%;
}
```

### 2. Phone Frame (App.css)
```css
.phone-frame {
  overflow: hidden; /* Mantém cantos arredondados no desktop */
  position: relative;
}
```

### 3. Cada Screen
```css
.dashboard-screen {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.dashboard-content {
  flex: 1;
  min-height: 0;
  overflow-y: auto; /* AQUI está o scroll */
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
}
```

## Como Funciona

A estrutura em camadas permite que:

1. **html/body/root** - Fixos sem scroll (previne bounce/overscroll do sistema)
2. **phone-frame** - Overflow hidden (mantém visual)
3. **[screen]-content** - **Scroll habilitado** com `-webkit-overflow-scrolling: touch`

## Checklist de Implementação

Para cada tela do app verificar:

- [ ] `.xxx-screen` tem `height: 100%` e `display: flex; flex-direction: column`
- [ ] `.xxx-content` tem `flex: 1`, `min-height: 0` e `overflow-y: auto`
- [ ] `-webkit-overflow-scrolling: touch` está presente
- [ ] `overscroll-behavior: contain` previne bounce indesejado

## Telas Já Configuradas

✅ Dashboard (`src/styles/Dashboard.css`)
- `.dashboard-screen` + `.dashboard-content` com scroll

## Telas que Podem Precisar de Ajuste

Se alguma tela não rolar, verificar se tem a estrutura:

```css
.nome-da-tela-screen {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.nome-da-tela-content {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
  overscroll-behavior: contain;
  padding-bottom: 90px; /* Espaço para bottom nav */
}
```

## Possível Conflito com Touch Events

Se o scroll vertical ainda não funcionar em alguma tela, pode haver conflito com handlers de touch (ex: carousel swipe). Nesses casos, adicionar lógica para diferenciar:

```javascript
const handleTouchMove = (e) => {
  // Detectar direção do movimento
  const deltaX = e.touches[0].clientX - touchStartX;
  const deltaY = e.touches[0].clientY - touchStartY;
  
  // Se movimento for mais horizontal, tratar como swipe
  // Se for mais vertical, deixar o scroll nativo funcionar
  if (Math.abs(deltaX) > Math.abs(deltaY)) {
    // Swipe horizontal - processar carousel
    e.preventDefault(); // Só previne se for horizontal
    setTouchDeltaX(deltaX);
  }
  // Se vertical, não faz nada - deixa scroll nativo
};
```

## Mobile vs Desktop

### Desktop (>480px)
- Frame com cantos arredondados (390x844px)
- Scroll dentro do frame

### Mobile (≤480px)
```css
@media (max-width: 480px) {
  .phone-frame {
    width: 100%;
    height: 100vh;
    height: 100dvh; /* Dynamic viewport height */
    border-radius: 0;
  }
}
```

## Teste no Mobile

Para testar:
1. Build: `npm run build`
2. Deploy ou servir localmente
3. Abrir no celular
4. Tentar arrastar verticalmente em cada tela
5. Verificar se o scroll funciona suavemente

## Problemas Conhecidos

- ❌ Se tocar no carousel e arrastar verticalmente, pode não rolar
  - **Solução**: Adicionar detecção de direção de swipe (horizontal vs vertical)

- ❌ Em algumas telas o scroll pode parecer "travado"
  - **Solução**: Verificar se tem `.xxx-content` com `overflow-y: auto`
