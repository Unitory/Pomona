import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import logoPomona from '../assets/logo-pomona-cropped.png';
import '../styles/Login.css';

function Login({ onNavigate }) {
  console.log('Login component mounted, onNavigate:', typeof onNavigate);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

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

      onNavigate('dashboard');
    } catch (err) {
      setError(err.message || 'Ocorreu um erro. Tente novamente.');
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
            disabled={loading}
          >
            {loading ? (
              <><Loader2 size={20} className="spinner" /> Entrando...</>
            ) : (
              'Entrar'
            )}
          </button>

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
  );
}

export default Login;
