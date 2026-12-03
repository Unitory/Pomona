import { useState, useEffect } from 'react';
import { Loader2, Fingerprint } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useBiometricAuth } from '../hooks/useBiometricAuth';
import BiometricSetup from '../components/BiometricSetup';
import logoPomona from '../assets/logo-pomona-cropped.png';
import '../styles/Login.css';

function Login({ onNavigate }) {
  console.log('Login component mounted, onNavigate:', typeof onNavigate);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showBiometricSetup, setShowBiometricSetup] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');

  const {
    isAvailable: biometricAvailable,
    isRegistered: biometricRegistered,
    loading: biometricLoading,
    checkAvailability,
    authenticateWithBiometric,
    storeBiometricPassword,
  } = useBiometricAuth();

  useEffect(() => {
    checkAvailability();
  }, [checkAvailability]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        if (signInError.message.includes('Invalid login credentials')) {
          throw new Error('E-mail ou senha incorretos');
        }
        if (signInError.message.includes('Email not confirmed')) {
          throw new Error('E-mail não confirmado. Verifique sua caixa de entrada.');
        }
        throw signInError;
      }

      // Armazena a senha temporariamente para configuração de biometria
      setCurrentPassword(password);
      storeBiometricPassword(password);

      // Verifica se deve mostrar o setup de biometria
      const skippedSetup = localStorage.getItem('biometric_setup_skipped');
      if (biometricAvailable && !biometricRegistered && !skippedSetup) {
        setShowBiometricSetup(true);
      } else {
        onNavigate('dashboard');
      }
    } catch (err) {
      setError(err.message || 'Ocorreu um erro. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleBiometricSetupSuccess = () => {
    setShowBiometricSetup(false);
    onNavigate('dashboard');
  };

  const handleBiometricSetupClose = () => {
    setShowBiometricSetup(false);
    onNavigate('dashboard');
  };

  const handleBiometricLogin = async () => {
    setError('');
    setLoading(true);

    try {
      const result = await authenticateWithBiometric();

      if (result.success) {
        onNavigate('dashboard');
      } else {
        setError(result.error || 'Falha na autenticação biométrica');
      }
    } catch (err) {
      setError(err.message || 'Erro ao autenticar com biometria');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      setError('Digite seu e-mail para recuperar a senha');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin,
      });

      if (resetError) throw resetError;

      setError('E-mail de recuperação enviado! Verifique sua caixa de entrada.');
    } catch (err) {
      setError(err.message || 'Erro ao enviar e-mail de recuperação');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="login-screen">
        <div className="login-content">
          <div className="login-logo">
            <img src={logoPomona} alt="Pomona — Minhas receitas" />
          </div>

          <form className="login-form" onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="E-mail"
            className="login-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={loading}
          />
          <input
            type="password"
            placeholder="Senha"
            className="login-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            disabled={loading}
          />

          {error && (
            <div className={`login-message ${error.includes('realizado') || error.includes('enviado') ? 'success' : 'error'}`}>
              {error}
            </div>
          )}

          <button
            type="submit"
            className="login-button"
            disabled={loading || biometricLoading}
          >
            {loading ? (
              <><Loader2 size={20} className="spinner" /> Entrando...</>
            ) : (
              'Entrar'
            )}
          </button>

          {biometricAvailable && biometricRegistered && (
            <button
              type="button"
              className="login-button biometric-button"
              onClick={handleBiometricLogin}
              disabled={loading || biometricLoading}
            >
              {biometricLoading ? (
                <><Loader2 size={20} className="spinner" /> Autenticando...</>
              ) : (
                <><Fingerprint size={20} /> Entrar com Biometria</>
              )}
            </button>
          )}

          <button
            type="button"
            className="login-button-secondary"
            onClick={() => {
              console.log('Botão Criar conta clicado');
              onNavigate('signUp');
            }}
            disabled={loading}
          >
            Criar conta
          </button>
        </form>

        <div className="login-footer">
          <button
            type="button"
            onClick={handleForgotPassword}
            className="login-link"
            disabled={loading}
          >
            Esqueci minha senha
          </button>
        </div>
      </div>
    </div>

    <BiometricSetup
      isOpen={showBiometricSetup}
      onClose={handleBiometricSetupClose}
      userEmail={email}
      onSuccess={handleBiometricSetupSuccess}
    />
  </>
  );
}

export default Login;
