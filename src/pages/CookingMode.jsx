import { useState, useEffect, useRef } from 'react';
import { X, ChevronLeft, ChevronRight, Clock, Pause, Play, RotateCcw, Bell, BellOff, Check, PartyPopper, ListChecks } from 'lucide-react';
import { formatQuantity } from '../utils/unitConverter';
import '../styles/CookingMode.css';

// Toca um bipe curto sem depender de nenhum arquivo de áudio externo.
function playBeep() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const playTone = (delay) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + delay + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + 0.35);
      osc.start(ctx.currentTime + delay);
      osc.stop(ctx.currentTime + delay + 0.4);
    };
    playTone(0);
    playTone(0.45);
  } catch {
    // Web Audio indisponível — ignora silenciosamente.
  }
}

// Notificação "best effort": funciona bem com o app aberto ou em segundo
// plano recente. O navegador pode suspender isso se o app ficar fechado
// por muito tempo ou a tela apagada por longos períodos — limitação real
// de apps web, não um bug.
async function notifyTimerDone(stepLabel) {
  if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;

  const title = 'Pomona — Timer concluído! ⏰';
  const body = stepLabel ? `Hora de continuar: ${stepLabel}` : 'Seu timer terminou.';
  const options = {
    body,
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    tag: 'pomona-timer',
    renotify: true,
  };

  try {
    if (navigator.serviceWorker?.controller) {
      const reg = await navigator.serviceWorker.ready;
      await reg.showNotification(title, options);
    } else {
      new Notification(title, options);
    }
  } catch {
    // Alguns navegadores bloqueiam notificação direta com SW ativo; ignora.
  }

  if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
}

function CookingMode({ recipe, step, onStepChange, onNavigate }) {
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerDuration, setTimerDuration] = useState(0);
  const [notifPermission, setNotifPermission] = useState(
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );
  const [isFinished, setIsFinished] = useState(false);
  const [showIngredients, setShowIngredients] = useState(false);

  const currentStep = recipe.passos?.[step];
  const hasTimer = currentStep?.tempo_minutos;
  const isLastStep = step === recipe.passos.length - 1;
  const wasRunningRef = useRef(false);

  useEffect(() => {
    if (hasTimer && timerDuration === 0) {
      setTimerDuration(currentStep.tempo_minutos * 60);
      setTimerSeconds(currentStep.tempo_minutos * 60);
    }
  }, [step, hasTimer, currentStep, timerDuration]);

  useEffect(() => {
    let interval;
    if (isTimerRunning && timerSeconds > 0) {
      wasRunningRef.current = true;
      interval = setInterval(() => {
        setTimerSeconds(prev => {
          if (prev <= 1) {
            setIsTimerRunning(false);
            if (wasRunningRef.current) {
              playBeep();
              notifyTimerDone(currentStep?.texto);
              wasRunningRef.current = false;
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timerSeconds, currentStep]);

  const resetStepTimerState = () => {
    setTimerSeconds(0);
    setTimerDuration(0);
    setIsTimerRunning(false);
    wasRunningRef.current = false;
  };

  const handleNext = () => {
    if (!isLastStep) {
      onStepChange(step + 1);
      resetStepTimerState();
    } else {
      setIsFinished(true);
    }
  };

  const handlePrevious = () => {
    if (step > 0) {
      onStepChange(step - 1);
      resetStepTimerState();
    }
  };

  const toggleTimer = () => {
    setIsTimerRunning(!isTimerRunning);
  };

  const resetTimer = () => {
    setTimerSeconds(timerDuration);
    setIsTimerRunning(false);
    wasRunningRef.current = false;
  };

  const handleEnableNotifications = async () => {
    if (typeof Notification === 'undefined') return;
    const result = await Notification.requestPermission();
    setNotifPermission(result);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = ((step + 1) / recipe.passos.length) * 100;

  if (isFinished) {
    return (
      <div className="cooking-mode-screen">
        <div className="cooking-mode-finished">
          <div className="finished-icon">
            <PartyPopper size={56} />
          </div>
          <h2 className="finished-title">Receita concluída!</h2>
          <p className="finished-subtitle">{recipe.titulo} está pronta. Bom apetite! 🍽️</p>
          <button
            className="nav-button primary finished-button"
            onClick={() => onNavigate('recipeDetail', recipe)}
          >
            Voltar para a receita
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="cooking-mode-screen">
      <div className="cooking-mode-header">
        <div className="cooking-mode-header-top">
          <button className="close-button" onClick={() => onNavigate('recipeDetail', recipe)}>
            <X size={24} />
          </button>
          <button className="ingredients-toggle" onClick={() => setShowIngredients(true)}>
            <ListChecks size={18} />
            Ingredientes
          </button>
        </div>
        <h2 className="cooking-mode-title">{recipe.titulo}</h2>
      </div>

      <div className="progress-bar">
        <div className="progress-fill" style={{ width: `${progress}%` }} />
      </div>

      <div className="cooking-mode-content">
        <div className="step-counter">
          Passo {step + 1} de {recipe.passos.length}
        </div>

        <div className="step-display">
          <p className="step-text-large">{currentStep?.texto}</p>
        </div>

        {hasTimer && (
          <div className="timer-section">
            <div className="timer-display">
              <Clock size={22} />
              <span className="timer-time">{formatTime(timerSeconds)}</span>
            </div>
            <div className="timer-controls">
              <button className="timer-button primary" onClick={toggleTimer}>
                {isTimerRunning ? <Pause size={20} /> : <Play size={20} />}
              </button>
              <button className="timer-button" onClick={resetTimer}>
                <RotateCcw size={20} />
              </button>
            </div>

            {notifPermission === 'default' && (
              <button className="notify-toggle" onClick={handleEnableNotifications}>
                <Bell size={16} />
                Avisar quando o timer terminar
              </button>
            )}
            {notifPermission === 'granted' && (
              <div className="notify-status">
                <Bell size={14} />
                Vamos te avisar quando terminar
              </div>
            )}
            {notifPermission === 'denied' && (
              <div className="notify-status muted">
                <BellOff size={14} />
                Notificações bloqueadas nas configurações do navegador
              </div>
            )}
          </div>
        )}
      </div>

      <div className="cooking-mode-navigation">
        <button
          className="nav-button"
          onClick={handlePrevious}
          disabled={step === 0}
        >
          <ChevronLeft size={24} />
          Anterior
        </button>
        <button
          className="nav-button primary"
          onClick={handleNext}
        >
          {isLastStep ? 'Concluir' : 'Próximo'}
          {isLastStep ? <Check size={24} /> : <ChevronRight size={24} />}
        </button>
      </div>

      {showIngredients && (
        <div className="ingredients-sheet-overlay" onClick={() => setShowIngredients(false)}>
          <div className="ingredients-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="ingredients-sheet-header">
              <h3>Ingredientes</h3>
              <button className="close-button" onClick={() => setShowIngredients(false)}>
                <X size={22} />
              </button>
            </div>
            <div className="ingredients-sheet-list">
              {recipe.ingredientes?.map((ing, i) => (
                <div key={i} className="ingredients-sheet-item">
                  <div className="ingredients-sheet-bullet" />
                  <span className="ingredients-sheet-qty">{formatQuantity(ing.quantidade)} {ing.unidade}</span>
                  <span className="ingredients-sheet-name">{ing.nome}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CookingMode;
