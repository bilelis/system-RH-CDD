import { useState } from 'react';
import { User } from '../../App';
import { DashboardLayout } from '../shared/DashboardLayout';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import {
  FileText,
  UserPlus,
  Edit,
  Home,
  FilePlus,
  Users
} from 'lucide-react';
import { useContracts } from '../../hooks/useContracts';
import { ContractGeneratorDialog } from '../contracts/ContractGeneratorDialog';
import { EmployeeRegistrationDialog } from '../employees/EmployeeRegistrationDialog';
import { ContractsTable } from '../contracts/ContractsTable';

interface SecretaireSRHDashboardProps {
  user: User;
  onLogout: () => void;
}

type View = 'overview' | 'contracts' | 'generate' | 'register';

export function SecretaireSRHDashboard({ user, onLogout }: SecretaireSRHDashboardProps) {
  const [currentView, setCurrentView] = useState<View>('overview');
  const [showGenerateDialog, setShowGenerateDialog] = useState(false);
  const [showRegisterDialog, setShowRegisterDialog] = useState(false);

  const { contracts, loading, refresh } = useContracts();

  const unsignedContracts = contracts.filter(c => !c.signed);
  const activeContracts = contracts.filter(c => c.status === 'active');

  const sidebarContent = (
    <nav className="space-y-2">
      <Button
        variant={currentView === 'overview' ? 'secondary' : 'ghost'}
        className="w-full justify-start"
        onClick={() => setCurrentView('overview')}
      >
        <Home className="w-4 h-4 mr-2" />
        Tableau de bord
      </Button>
      <Button
        variant={currentView === 'contracts' ? 'secondary' : 'ghost'}
        className="w-full justify-start"
        onClick={() => setCurrentView('contracts')}
      >
        <FileText className="w-4 h-4 mr-2" />
        Contrats CDD
      </Button>
      <Button
        variant={currentView === 'generate' ? 'secondary' : 'ghost'}
        className="w-full justify-start"
        onClick={() => setShowGenerateDialog(true)}
      >
        <FilePlus className="w-4 h-4 mr-2" />
        Générer un contrat
      </Button>
      <Button
        variant={currentView === 'register' ? 'secondary' : 'ghost'}
        className="w-full justify-start"
        onClick={() => setShowRegisterDialog(true)}
      >
        <UserPlus className="w-4 h-4 mr-2" />
        Nouveau salarié
      </Button>
    </nav>
  );

  return (
    <DashboardLayout
      user={user}
      onLogout={onLogout}
      sidebarContent={sidebarContent}
      accentColor="bg-blue-600"
    >
      {/* Overview */}
      {currentView === 'overview' && (
        <div className="space-y-6">
          <div>
            <h1 className="text-gray-900 mb-2">Secrétaire SRH</h1>
            <p className="text-gray-600">
              Gestion des contrats CDD et enregistrement des nouveaux salariés
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm">Contrats actifs</CardTitle>
                <FileText className="w-4 h-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl text-gray-900">{loading ? '...' : activeContracts.length}</div>
                <p className="text-xs text-gray-600 mt-1">
                  Contrats CDD en cours
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm">Contrats non signés</CardTitle>
                <Edit className="w-4 h-4 text-orange-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl text-gray-900">{loading ? '...' : unsignedContracts.length}</div>
                <p className="text-xs text-gray-600 mt-1">
                  En attente de signature
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm">Nouveaux salariés</CardTitle>
                <Users className="w-4 h-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl text-gray-900">8</div>
                <p className="text-xs text-gray-600 mt-1">
                  Ce mois-ci
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setShowGenerateDialog(true)}>
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <FilePlus className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <CardTitle>Générer un contrat CDD</CardTitle>
                    <CardDescription>Créer un nouveau contrat</CardDescription>
                  </div>
                </div>
              </CardHeader>
            </Card>

            <Card className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setShowRegisterDialog(true)}>
              <CardHeader>
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                    <UserPlus className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <CardTitle>Enregistrer un nouveau salarié</CardTitle>
                    <CardDescription>Ajouter une nouvelle recrue</CardDescription>
                  </div>
                </div>
              </CardHeader>
            </Card>
          </div>

          {/* Unsigned Contracts */}
          {unsignedContracts.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Contrats non signés</CardTitle>
                <CardDescription>
                  Ces contrats peuvent être modifiés
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div>Chargement...</div>
                ) : (
                  <ContractsTable
                    contracts={unsignedContracts}
                    showActions
                    accentColor="blue"
                  />
                )}
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Contracts View */}
      {currentView === 'contracts' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-gray-900 mb-2">Contrats CDD</h1>
              <p className="text-gray-600">
                Gérer tous les contrats à durée déterminée
              </p>
            </div>
            <Button onClick={() => setShowGenerateDialog(true)}>
              <FilePlus className="w-4 h-4 mr-2" />
              Générer un contrat
            </Button>
          </div>

          <Card>
            <CardContent className="pt-6">
              {loading ? (
                <div>Chargement...</div>
              ) : (
                <ContractsTable
                  contracts={contracts}
                  showActions
                  accentColor="blue"
                />
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Dialogs */}
      <ContractGeneratorDialog
        open={showGenerateDialog}
        onOpenChange={setShowGenerateDialog}
        onSuccess={refresh}
      />
      <EmployeeRegistrationDialog
        open={showRegisterDialog}
        onOpenChange={setShowRegisterDialog}
      />
    </DashboardLayout>
  );
}
