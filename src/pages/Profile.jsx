import { useState, useEffect, useRef } from 'react';
import { User, ChevronRight, Pencil, Check, X, Camera } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useStorage } from '../hooks/useStorage';
import '../styles/Profile.css';
import BottomNav from '../components/BottomNav';

function Profile({ onNavigate, onLogout }) {
  const { uploadAvatar } = useStorage();
  const avatarInputRef = useRef(null);

  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({
    totalReceitas: 0,
    totalFavoritas: 0,
  });

  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [savingName, setSavingName] = useState(false);

  const loadData = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setUser(user);
    setNameInput(user?.user_metadata?.name || '');

    if (user) {
      const { data: receitas } = await supabase
        .from('receitas')
        .select('favorita')
        .eq('user_id', user.id);

      if (receitas) {
        setStats({
          totalReceitas: receitas.length,
          totalFavoritas: receitas.filter(r => r.favorita).length,
        });
      }
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const menuItems = [
    { label: 'Minhas Receitas Favoritas', action: () => onNavigate('recipeList') },
    { label: 'Configurações', action: () => alert('Tela de configurações') },
    { label: 'Sobre o App', action: () => alert('Sobre o app') },
    { label: 'Ajuda', action: () => alert('Tela de ajuda') },
  ];

  const handleLogout = async () => {
    await supabase.auth.signOut();
    if (onLogout) onLogout();
  };

  const handleAvatarChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadingAvatar(true);
    try {
      const avatarUrl = await uploadAvatar(file);
      const { error } = await supabase.auth.updateUser({
        data: { avatar_url: avatarUrl },
      });
      if (error) throw error;
      await loadData();
    } catch (err) {
      alert(`Erro ao atualizar foto: ${err.message}`);
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSaveName = async () => {
    const trimmed = nameInput.trim();
    if (!trimmed) {
      alert('O nome não pode ficar vazio');
      return;
    }

    setSavingName(true);
    try {
      const { error } = await supabase.auth.updateUser({
        data: { name: trimmed },
      });
      if (error) throw error;
      await loadData();
      setEditingName(false);
    } catch (err) {
      alert(`Erro ao atualizar nome: ${err.message}`);
    } finally {
      setSavingName(false);
    }
  };

  const cancelEditName = () => {
    setNameInput(user?.user_metadata?.name || '');
    setEditingName(false);
  };

  return (
    <div className="profile-screen">
      <div className="profile-content">
        <div className="profile-header">
          <button
            type="button"
            className="profile-avatar"
            onClick={() => avatarInputRef.current?.click()}
            disabled={uploadingAvatar}
          >
            {user?.user_metadata?.avatar_url ? (
              <img src={user.user_metadata.avatar_url} alt="Foto de perfil" />
            ) : (
              <User size={48} />
            )}
            <span className="profile-avatar-edit">
              <Camera size={16} />
            </span>
          </button>
          <input
            ref={avatarInputRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={handleAvatarChange}
          />
          {uploadingAvatar && <p className="profile-avatar-status">Enviando foto...</p>}

          {editingName ? (
            <div className="profile-name-edit">
              <input
                type="text"
                className="profile-name-input"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                disabled={savingName}
                autoFocus
              />
              <button
                type="button"
                className="profile-name-action confirm"
                onClick={handleSaveName}
                disabled={savingName}
              >
                <Check size={18} />
              </button>
              <button
                type="button"
                className="profile-name-action cancel"
                onClick={cancelEditName}
                disabled={savingName}
              >
                <X size={18} />
              </button>
            </div>
          ) : (
            <h2 className="profile-name" onClick={() => setEditingName(true)}>
              {user?.user_metadata?.name || 'Usuário'}
              <Pencil size={14} className="profile-name-pencil" />
            </h2>
          )}

          <p className="profile-email">{user?.email || ''}</p>
        </div>

        <div className="profile-stats">
          <div className="stat-item">
            <div className="stat-value">{stats.totalReceitas}</div>
            <div className="stat-label">Receitas</div>
          </div>
          <div className="stat-item">
            <div className="stat-value">{stats.totalFavoritas}</div>
            <div className="stat-label">Favoritas</div>
          </div>
        </div>

        <div className="profile-menu">
          {menuItems.map((item, index) => (
            <button key={index} className="profile-menu-item" onClick={item.action}>
              <span className="menu-item-label">{item.label}</span>
              <ChevronRight size={20} />
            </button>
          ))}
        </div>

        <button className="logout-button" onClick={handleLogout}>Sair</button>
      </div>

      <BottomNav currentTab="profile" onNavigate={onNavigate} />
    </div>
  );
}

export default Profile;
