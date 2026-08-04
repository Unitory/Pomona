import { useState } from 'react';
import { Loader2, ArrowLeft } from 'lucide-react';
import { supabase } from '../lib/supabase';
import simboloPomona from '../assets/simbolo-pomona.png';
import '../styles/Login.css';

function SignUp({ onNavigate }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('As senhas não coincidem');
      return;
    }

    if (password.length < 6) {
      setError('A senha deve ter no mínimo 6 caracteres');
      return;
    }

    setLoading(true);

    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            name: name || email.split('@')[0],
          },
          emailRedirectTo: window.location.origin,
        },
      });

      if (signUpError) throw signUpError;

      if (data?.user?.identities?.length === 0) {
        setError('Este e-mail já está cadastrado. Faça login.');
      } else {
        // Redireciona para tela de verificação
        onNavigate('verifyEmail', { email, userId: data.user?.id });
      }
    } catch (err) {
      setError(err.message || 'Ocorreu um erro. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-screen">
      <div className="login-content">
        <button
          onClick={() => onNavigate('login')}
          style={{
            background: 'none',
            border: 'none',
            color: 'white',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '24px',
            fontSize: '14px',
            opacity: 0.9,
          }}
        >
          <ArrowLeft size={20} />
          Voltar para login
        </button>

        <div className="login-icon">
          <img src={simboloPomona} alt="Pomona" width={64} height={64} />
        </div>
        <h1 className="login-title">Criar Conta</h1>
        <p className="login-subtitle">Comece a organizar suas receitas</p>

        <form className="login-form" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Nome"
            className="login-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            disabled={loading}
          />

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
            placeholder="Senha (mínimo 6 caracteres)"
            className="login-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            disabled={loading}
          />

          <input
            type="password"
            placeholder="Confirmar senha"
            className="login-input"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
            minLength={6}
            disabled={loading}
          />

          {error && (
            <div className="login-message error">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="login-button"
            disabled={loading}
          >
            {loading ? (
              <><Loader2 size={20} className="spinner" /> Criando conta...</>
            ) : (
              'Criar Conta'
            )}
          </button>
        </form>

        <div className="login-footer">
          <span style={{ color: 'rgba(255, 255, 255, 0.8)' }}>Já tem uma conta?</span>
          <button
            type="button"
            onClick={() => onNavigate('login')}
            className="login-link"
            disabled={loading}
            style={{ marginLeft: '8px' }}
          >
            Fazer login
          </button>
        </div>
      </div>
    </div>
  );
}

export default SignUp;
