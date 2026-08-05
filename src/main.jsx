import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// A splash será removida pelo próprio App quando terminar de carregar
// Não removemos aqui para evitar flash branco durante o carregamento

// Register Service Worker for PWA (produção apenas — em dev ele fica
// fazendo cache de módulos e serve versões antigas do código depois de
// qualquer soluço de rede, o que trava a UI numa versão desatualizada)
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js')
      .then((registration) => {
        console.log('SW registered:', registration);
      })
      .catch((error) => {
        console.log('SW registration failed:', error);
      });
  });
} else if ('serviceWorker' in navigator) {
  // Remove qualquer service worker registrado anteriormente durante dev
  // (de antes desta correção) para não deixar cache antigo travado.
  navigator.serviceWorker.getRegistrations().then((regs) => {
    regs.forEach((reg) => reg.unregister());
  });
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
