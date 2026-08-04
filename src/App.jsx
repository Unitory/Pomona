import { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';
import './App.css';
import Login from './pages/Login';
import SignUp from './pages/SignUp';
import VerifyEmail from './pages/VerifyEmail';
import Dashboard from './pages/Dashboard';
import RecipeList from './pages/RecipeList';
import RecipeDetail from './pages/RecipeDetail';
import EditRecipe from './pages/EditRecipe';
import CookingMode from './pages/CookingMode';
import AddRecipe from './pages/AddRecipe';
import AddRecipeManual from './pages/AddRecipeManual';
import AddByPhoto from './pages/AddByPhoto';
import MeasurementConverter from './pages/MeasurementConverter';
import Calculator from './pages/Calculator';
import Splash from './components/Splash';
import Profile from './pages/Profile';
import Favorites from './pages/Favorites';
import Settings from './pages/Settings';
import Help from './pages/Help';
import EmptyState from './pages/EmptyState';

function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentScreen, setCurrentScreen] = useState('dashboard');
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [cookingStep, setCookingStep] = useState(0);
  const [verifyEmailData, setVerifyEmailData] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (!session && currentScreen !== 'signUp' && currentScreen !== 'verifyEmail') {
        setCurrentScreen('login');
      } else if (session && (currentScreen === 'login' || currentScreen === 'signUp' || currentScreen === 'verifyEmail')) {
        setCurrentScreen('dashboard');
      }
    });

    return () => subscription.unsubscribe();
  }, [currentScreen]);

  const navigate = (screen, data = null) => {
    console.log('Navigate chamado:', screen, data);
    setCurrentScreen(screen);
    if (screen === 'recipeDetail' || screen === 'cookingMode' || screen === 'editRecipe') {
      setSelectedRecipe(data);
    }
    if (screen === 'cookingMode') {
      setCookingStep(0);
    }
    if (screen === 'verifyEmail') {
      setVerifyEmailData(data);
    }
  };

  const handleLogout = () => {
    setCurrentScreen('login');
  };

  const renderScreen = () => {
    console.log('RenderScreen - currentScreen:', currentScreen, 'session:', !!session);
    // Telas de autenticação (sem sessão)
    if (!session) {
      switch (currentScreen) {
        case 'signUp':
          console.log('Renderizando SignUp');
          return <SignUp onNavigate={navigate} />;
        case 'verifyEmail':
          return <VerifyEmail email={verifyEmailData?.email} onNavigate={navigate} />;
        default:
          console.log('Renderizando Login (default)');
          return <Login onNavigate={navigate} />;
      }
    }

    switch (currentScreen) {
      case 'login':
        return <Dashboard onNavigate={navigate} />;
      case 'dashboard':
        return <Dashboard onNavigate={navigate} />;
      case 'recipeList':
        return <RecipeList onNavigate={navigate} />;
      case 'recipeDetail':
        return <RecipeDetail recipe={selectedRecipe} onNavigate={navigate} />;
      case 'editRecipe':
        return <EditRecipe recipe={selectedRecipe} onNavigate={navigate} />;
      case 'cookingMode':
        return <CookingMode recipe={selectedRecipe} step={cookingStep} onStepChange={setCookingStep} onNavigate={navigate} />;
      case 'addRecipe':
        return <AddRecipe onNavigate={navigate} />;
      case 'addRecipeManual':
        return <AddRecipeManual onNavigate={navigate} />;
      case 'addByPhoto':
        return <AddByPhoto onNavigate={navigate} />;
      case 'converter':
        return <MeasurementConverter onNavigate={navigate} />;
      case 'calculator':
        return <Calculator onNavigate={navigate} />;
      case 'profile':
        return <Profile onNavigate={navigate} onLogout={handleLogout} />;
      case 'favorites':
        return <Favorites onNavigate={navigate} />;
      case 'settings':
        return <Settings onNavigate={navigate} />;
      case 'help':
        return <Help onNavigate={navigate} />;
      case 'emptyState':
        return <EmptyState onNavigate={navigate} />;
      default:
        return <Dashboard onNavigate={navigate} />;
    }
  };

  if (loading) {
    return (
      <div className="app-container">
        <div className="phone-frame">
          <Splash />
        </div>
      </div>
    );
  }

  return (
    <div className="app-container">
      <div className="phone-frame">
        {renderScreen()}
      </div>
    </div>
  );
}

export default App;
