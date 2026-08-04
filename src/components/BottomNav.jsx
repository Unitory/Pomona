import { Home, BookOpen, PlusCircle, SlidersHorizontal, User } from 'lucide-react';
import '../styles/BottomNav.css';

function BottomNav({ currentTab, onNavigate }) {
  const tabs = [
    { id: 'home', icon: Home, label: 'Início', screen: 'dashboard' },
    { id: 'recipes', icon: BookOpen, label: 'Receitas', screen: 'recipeList' },
    { id: 'add', icon: PlusCircle, label: 'Adicionar', screen: 'addRecipe' },
    { id: 'converter', icon: SlidersHorizontal, label: 'Converter', screen: 'converter' },
    { id: 'profile', icon: User, label: 'Perfil', screen: 'profile' },
  ];

  return (
    <div className="bottom-nav">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = currentTab === tab.id;
        return (
          <button
            key={tab.id}
            className={`bottom-nav-item ${isActive ? 'active' : ''}`}
            onClick={() => onNavigate(tab.screen)}
          >
            <Icon size={24} strokeWidth={isActive ? 2 : 1.5} />
            <span className="bottom-nav-label">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export default BottomNav;
