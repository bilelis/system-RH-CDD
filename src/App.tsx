import { useState } from 'react';
import { LoginPage } from './components/auth/LoginPage';
import { SignUpPage } from './components/auth/SignUpPage';
import { SecretaireSRHDashboard } from './components/dashboards/SecretaireSRHDashboard';
import { SalarieDashboard } from './components/dashboards/SalarieDashboard';
import { ChefServiceDashboard } from './components/dashboards/ChefServiceDashboard';
import { DirecteurSRHDashboard } from './components/dashboards/DirecteurSRHDashboard';
import { EmployeAdminDashboard } from './components/dashboards/EmployeAdminDashboard';
import { useAuth } from './contexts/AuthContext';

export type UserRole =
  | 'secretaire-srh'
  | 'salarie'
  | 'chef-service'
  | 'directeur-srh'
  | 'employe-admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

type AuthView = 'login' | 'signup';

function App() {
  const { user, loading, signOut } = useAuth();
  const [authView, setAuthView] = useState<AuthView>('login');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-gray-600">Chargement...</div>
      </div>
    );
  }

  if (!user) {
    if (authView === 'signup') {
      return (
        <SignUpPage
          onBackToLogin={() => setAuthView('login')}
        />
      );
    }
    return (
      <LoginPage
        onGoToSignUp={() => setAuthView('signup')}
      />
    );
  }

  // Render dashboard based on user role
  switch (user.role) {
    case 'secretaire-srh':
      return <SecretaireSRHDashboard user={user} onLogout={signOut} />;
    case 'salarie':
      return <SalarieDashboard user={user} onLogout={signOut} />;
    case 'chef-service':
      return <ChefServiceDashboard user={user} onLogout={signOut} />;
    case 'directeur-srh':
      return <DirecteurSRHDashboard user={user} onLogout={signOut} />;
    case 'employe-admin':
      return <EmployeAdminDashboard user={user} onLogout={signOut} />;
    default:
      return (
        <LoginPage
          onGoToSignUp={() => setAuthView('signup')}
        />
      );
  }
}

export default App;