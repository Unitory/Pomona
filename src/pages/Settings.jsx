import { useState, useEffect } from 'react';
import { ChevronLeft, Key, LogOut, User, Mail, Trash2, Fingerprint, Shield } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useBiometricAuth } from '../hooks/useBiometricAuth';
import BiometricSetup from '../components/BiometricSetup';
import '../styles/Settings.css';

function Settings({ onNavigate }) {
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [showBiometricSetup, setShowBiometricSetup] = useState(false);
  const [userEmail, setUserEmail] = useState('');

  const {
    isAvailable: biometricAvailable,
    isRegistered: biometricRegistered,
    checkAvailability,
    removeBiometric,
  } = useBiometricAuth();

  useEffect(() => {
    checkAvailability();
    loadUserEmail();
  }, [checkAvailability]);

  const loadUserEmail = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      setUserEmail(user.email);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: 'As senhas não coincidem' });
      return;
    }

    if (newPassword.length < 6) {
      setMessage({ type: 'error', text: 'A senha deve ter no mínimo 6 caracteres' });
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (error) throw error;

      setMessage({ type: 'success', text: 'Senha alterada com sucesso!' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');

      setTimeout(() => {
        setShowChangePassword(false);
        setMessage({ type: '', text: '' });
      }, 2000);
    } catch (error) {
      setMessage({ type: 'error', text: error.message || 'Erro ao alterar senha' });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    if (window.confirm('Tem certeza que deseja sair?')) {
      await supabase.auth.signOut();
      onNavigate('login');
    }
  };

  const handleDeleteAccount = async () => {
    if (window.confirm('⚠️ ATENÇÃO: Esta ação é irreversível!\n\nTem certeza que deseja excluir sua conta? Todas as suas receitas serão perdidas.')) {
      if (window.confirm('Confirme novamente: Deseja realmente excluir sua conta permanentemente?')) {
        // Aqui você implementaria a lógica de exclusão
        // Por enquanto, apenas um alerta
        alert('Funcionalidade de exclusão de conta será implementada em breve.');
      }
    }
  };

  const handleToggleBiometric = () => {
    if (biometricRegistered) {
      if (window.confirm('Deseja desativar o login por biometria?')) {
        removeBiometric();
        setMessage({ type: 'success', text: 'Biometria desativada com sucesso!' });
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
      }
    } else {
      setShowBiometricSetup(true);
    }
  };

  const handleBiometricSetupSuccess = () => {
    setShowBiometricSetup(false);
    setMessage({ type: 'success', text: 'Biometria ativada com sucesso!' });
    setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    checkAvailability();
  };

  return (
    <div className="settings-screen">
      <div className="settings-header">
        <button className="back-button" onClick={() => onNavigate('profile')}>
          <ChevronLeft size={24} />
        </button>
        <h1 className="settings-title">Configurações</h1>
        <div style={{ width: 24 }} />
      </div>

      <div className="settings-content">
        {/* Seção: Conta */}
        <div className="settings-section">
          <h2 className="settings-section-title">Conta</h2>

          <button
            className="settings-item"
            onClick={() => setShowChangePassword(!showChangePassword)}
          >
            <div className="settings-item-icon">
              <Key size={20} />
            </div>
            <div className="settings-item-content">
              <span className="settings-item-title">Alterar Senha</span>
              <span className="settings-item-subtitle">Atualizar sua senha de acesso</span>
            </div>
          </button>

          {showChangePassword && (
            <div className="settings-form">
              <form onSubmit={handleChangePassword}>
                <div className="form-group">
                  <label className="form-label">Nova Senha</label>
                  <input
                    type="password"
                    className="form-input"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Confirmar Nova Senha</label>
                  <input
                    type="password"
                    className="form-input"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Digite novamente"
                    required
                  />
                </div>

                {message.text && (
                  <div className={`message message-${message.type}`}>
                    {message.text}
                  </div>
                )}

                <button
                  type="submit"
                  className="form-submit"
                  disabled={loading}
                >
                  {loading ? 'Alterando...' : 'Alterar Senha'}
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Seção: Segurança */}
        <div className="settings-section">
          <h2 className="settings-section-title">Segurança</h2>

          {biometricAvailable ? (
            <button
              className="settings-item"
              onClick={handleToggleBiometric}
            >
              <div className="settings-item-icon">
                <Fingerprint size={20} />
              </div>
              <div className="settings-item-content">
                <span className="settings-item-title">
                  Login por Biometria
                </span>
                <span className="settings-item-subtitle">
                  {biometricRegistered
                    ? 'Ativado - Toque para desativar'
                    : 'Use Face ID, Touch ID ou impressão digital'}
                </span>
              </div>
              <div className={`settings-toggle ${biometricRegistered ? 'active' : ''}`}>
                <div className="settings-toggle-thumb" />
              </div>
            </button>
          ) : (
            <div className="settings-item disabled">
              <div className="settings-item-icon">
                <Fingerprint size={20} />
              </div>
              <div className="settings-item-content">
                <span className="settings-item-title">Login por Biometria</span>
                <span className="settings-item-subtitle">
                  Não disponível neste dispositivo
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Seção: Sobre */}
        <div className="settings-section">
          <h2 className="settings-section-title">Sobre</h2>

          <div className="settings-item">
            <div className="settings-item-content">
              <span className="settings-item-title">Versão do App</span>
              <span className="settings-item-subtitle">1.0.0</span>
            </div>
          </div>

          <div className="settings-item">
            <div className="settings-item-content">
              <span className="settings-item-title">Pomona</span>
              <span className="settings-item-subtitle">Suas receitas favoritas, sempre à mão</span>
            </div>
          </div>
        </div>

        {/* Seção: Ações */}
        <div className="settings-section">
          <h2 className="settings-section-title">Ações</h2>

          <button className="settings-item" onClick={handleLogout}>
            <div className="settings-item-icon">
              <LogOut size={20} />
            </div>
            <div className="settings-item-content">
              <span className="settings-item-title">Sair</span>
              <span className="settings-item-subtitle">Desconectar da conta</span>
            </div>
          </button>

          <button className="settings-item danger" onClick={handleDeleteAccount}>
            <div className="settings-item-icon">
              <Trash2 size={20} />
            </div>
            <div className="settings-item-content">
              <span className="settings-item-title">Excluir Conta</span>
              <span className="settings-item-subtitle">Remover permanentemente todos os dados</span>
            </div>
          </button>
        </div>
      </div>

      <BiometricSetup
        isOpen={showBiometricSetup}
        onClose={() => setShowBiometricSetup(false)}
        userEmail={userEmail}
        onSuccess={handleBiometricSetupSuccess}
      />
    </div>
  );
}

export default Settings;
