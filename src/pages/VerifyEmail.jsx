import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import simboloPomona from '../assets/simbolo-pomona.png';
import '../styles/Login.css';

function VerifyEmail({ email, onNavigate }) {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendLoading, setResendLoading] = useState(false);
  const [resendMessage, setResendMessage] = useState('');

  const handleVerify = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data, error: verifyError } = await supabase.auth.verifyOtp({
        email,
        token: code,
        type: 'signup',
      });

      if (verifyError) {
        if (verifyError.message.includes('Token has expired')) {
          throw new Error('Código expirado. Solicite um novo código.');
        } else if (verifyError.message.includes('invalid')) {
          throw new Error('Código inválido. Verifique e tente novamente.');
        }
        throw verifyError;
      }

      if (data?.user) {
        // Verificação bem-sucedida, redireciona para dashboard
        onNavigate('dashboard');
      }
    } catch (err) {
      setError(err.message || 'Erro ao verificar código');
    } finally {
      setLoading(false);
    }
  };

  const handleResendCode = async () => {
    setResendLoading(true);
    setResendMessage('');
    setError('');

    try {
      const { error: resendError } = await supabase.auth.resend({
        type: 'signup',
        email,
      });

      if (resendError) throw resendError;

      setResendMessage('Novo código enviado! Verifique seu e-mail.');
    } catch (err) {
      setError(err.message || 'Erro ao reenviar código');
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div className="login-screen">
      <div className="login-content">
        <div className="login-icon">
          <img src={simboloPomona} alt="Pomona" width={64} height={64} />
        </div>
        <h1 className="login-title">Verifique seu E-mail</h1>
        <p className="login-subtitle">
          Enviamos um código de 6 dígitos para<br />
          <strong style={{ color: 'white' }}>{email}</strong>
        </p>

        <form className="login-form" onSubmit={handleVerify}>
          <input
            type="text"
            placeholder="Digite o código de 6 dígitos"
            className="login-input"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            required
            maxLength={6}
            disabled={loading}
            style={{ textAlign: 'center', fontSize: '24px', letterSpacing: '8px' }}
          />

          {error && (
            <div className="login-message error">
              {error}
            </div>
          )}

          {resendMessage && (
            <div className="login-message success">
              {resendMessage}
            </div>
          )}

          <button
            type="submit"
            className="login-button"
            disabled={loading || code.length !== 6}
          >
            {loading ? (
              <><Loader2 size={20} className="spinner" /> Verificando...</>
            ) : (
              'Verificar Código'
            )}
          </button>
        </form>

        <div className="login-footer">
          <span style={{ color: 'rgba(255, 255, 255, 0.8)' }}>Não recebeu o código?</span>
          <button
            type="button"
            onClick={handleResendCode}
            className="login-link"
            disabled={resendLoading}
            style={{ marginLeft: '8px' }}
          >
            {resendLoading ? 'Enviando...' : 'Reenviar'}
          </button>
        </div>

        <div className="login-footer" style={{ marginTop: '12px' }}>
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="login-link"
          >
            Voltar para login
          </button>
        </div>
      </div>
    </div>
  );
}

export default VerifyEmail;
