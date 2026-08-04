import { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, Clock, Pause, Play, RotateCcw } from 'lucide-react';
import '../styles/CookingMode.css';

function CookingMode({ recipe, step, onStepChange, onNavigate }) {
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerDuration, setTimerDuration] = useState(0);

  const currentStep = recipe.passos?.[step];
  const hasTimer = currentStep?.tempo_minutos;

  useEffect(() => {
    if (hasTimer && timerDuration === 0) {
      setTimerDuration(currentStep.tempo_minutos * 60);
      setTimerSeconds(currentStep.tempo_minutos * 60);
    }
  }, [step, hasTimer, currentStep, timerDuration]);

  useEffect(() => {
    let interval;
    if (isTimerRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds(prev => {
          if (prev <= 1) {
            setIsTimerRunning(false);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timerSeconds]);

  const handleNext = () => {
    if (step < recipe.passos.length - 1) {
      onStepChange(step + 1);
      setTimerSeconds(0);
      setTimerDuration(0);
      setIsTimerRunning(false);
    }
  };

  const handlePrevious = () => {
    if (step > 0) {
      onStepChange(step - 1);
      setTimerSeconds(0);
      setTimerDuration(0);
      setIsTimerRunning(false);
    }
  };

  const toggleTimer = () => {
    setIsTimerRunning(!isTimerRunning);
  };

  const resetTimer = () => {
    setTimerSeconds(timerDuration);
    setIsTimerRunning(false);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const progress = ((step + 1) / recipe.passos.length) * 100;

  return (
    <div className="cooking-mode-screen">
      <div className="cooking-mode-header">
        <button className="close-button" onClick={() => onNavigate('recipeDetail', recipe)}>
          <X size={24} />
        </button>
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
              <Clock size={24} />
              <span className="timer-time">{formatTime(timerSeconds)}</span>
            </div>
            <div className="timer-controls">
              <button className="timer-button" onClick={toggleTimer}>
                {isTimerRunning ? <Pause size={20} /> : <Play size={20} />}
              </button>
              <button className="timer-button" onClick={resetTimer}>
                <RotateCcw size={20} />
              </button>
            </div>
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
          disabled={step === recipe.passos.length - 1}
        >
          {step === recipe.passos.length - 1 ? 'Concluir' : 'Próximo'}
          <ChevronRight size={24} />
        </button>
      </div>
    </div>
  );
}

export default CookingMode;
