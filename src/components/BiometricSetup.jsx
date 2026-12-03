import { useState } from 'react';
import { Fingerprint, X, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { useBiometricAuth } from '../hooks/useBiometricAuth';
import '../styles/BiometricSetup.css';

function BiometricSetup({ isOpen, onClose, userEmail, onSuccess }) {
  const [step, setStep] = useState('intro'); // intro, processing, success, error
  const [errorMessage, setErrorMessage] = useState('');

  const {
    isAvailable,
    loading,
    registerBiometric,
  } = useBiometricAuth();

  const handleSetupBiometric = async () => {
    setStep('processing');
    setErrorMessage('');

    try {
      const result = await registerBiometric(userEmail);

      if (result.success) {
        setStep('success');
        setTimeout(() => {
          onSuccess?.();
          onClose();
        }, 2000);
      } else {
        setStep('error');
        setErrorMessage(result.error || 'Erro ao configurar biometria');
      }
    } catch (err) {
      setStep('error');
      setErrorMessage(err.message || 'Erro ao configurar biometria');
    }
  };

  const handleSkip = () => {
    localStorage.setItem('biometric_setup_skipped', 'true');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="biometric-setup-overlay">
      <div className="biometric-setup-modal">
        <button className="biometric-setup-close" onClick={handleSkip}>
          <X size={24} />
        </button>

        {step === 'intro' && (
          <>
            <div className="biometric-setup-icon">
              <Fingerprint size={64} />
            </div>

            <h2 className="biometric-setup-title">
              Ativar Login por Biometria?
            </h2>

            <p className="biometric-setup-description">
              Faça login de forma mais rápida e segura usando{' '}
              <strong>Face ID, Touch ID ou impressão digital</strong>.
            </p>

            <ul className="biometric-setup-benefits">
              <li>✓ Login mais rápido</li>
              <li>✓ Mais seguro que senha</li>
              <li>✓ Funciona offline</li>
            </ul>

            {!isAvailable && (
              <div className="biometric-setup-warning">
                <AlertCircle size={20} />
                <span>
                  Seu dispositivo ou navegador não suporta autenticação biométrica
                </span>
              </div>
            )}

            <div className="biometric-setup-actions">
              <button
                className="biometric-setup-button primary"
                onClick={handleSetupBiometric}
                disabled={!isAvailable || loading}
              >
                {loading ? (
                  <><Loader2 size={20} className="spinner" /> Configurando...</>
                ) : (
                  'Ativar Biometria'
                )}
              </button>

              <button
                className="biometric-setup-button secondary"
                onClick={handleSkip}
                disabled={loading}
              >
                Agora não
              </button>
            </div>
          </>
        )}

        {step === 'processing' && (
          <>
            <div className="biometric-setup-icon processing">
              <Loader2 size={64} className="spinner" />
            </div>

            <h2 className="biometric-setup-title">
              Configurando Biometria
            </h2>

            <p className="biometric-setup-description">
              Siga as instruções do seu dispositivo para autenticar sua identidade.
            </p>
          </>
        )}

        {step === 'success' && (
          <>
            <div className="biometric-setup-icon success">
              <CheckCircle size={64} />
            </div>

            <h2 className="biometric-setup-title">
              Biometria Ativada!
            </h2>

            <p className="biometric-setup-description">
              Agora você pode fazer login usando sua biometria.
            </p>
          </>
        )}

        {step === 'error' && (
          <>
            <div className="biometric-setup-icon error">
              <AlertCircle size={64} />
            </div>

            <h2 className="biometric-setup-title">
              Erro ao Configurar
            </h2>

            <p className="biometric-setup-description">
              {errorMessage}
            </p>

            <div className="biometric-setup-actions">
              <button
                className="biometric-setup-button primary"
                onClick={handleSetupBiometric}
              >
                Tentar Novamente
              </button>

              <button
                className="biometric-setup-button secondary"
                onClick={handleSkip}
              >
                Cancelar
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default BiometricSetup;
