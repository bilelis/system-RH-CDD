import { useState } from 'react';
import { User } from '../../App';
import { DashboardLayout } from '../shared/DashboardLayout';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import {
  FileText,
  Bell,
  RefreshCw,
  Home,
  AlertCircle,
  Calendar
} from 'lucide-react';
import { useContracts } from '../../hooks/useContracts';
import { mockNotifications, mockRenewalRequests } from '../../lib/mockData';
import { RenewalRequestDialog } from '../renewals/RenewalRequestDialog';

interface SalarieDashboardProps {
  user: User;
  onLogout: () => void;
}

type View = 'overview' | 'notifications' | 'contract' | 'renewals';

export function SalarieDashboard({ user, onLogout }: SalarieDashboardProps) {
  const [currentView, setCurrentView] = useState<View>('overview');
  const [showRenewalDialog, setShowRenewalDialog] = useState(false);

  const { contracts, loading } = useContracts();

  // Find user's contract (filtering by something unique would be better if we had auth link, 
  // but for now relying on filtering logic or just picking first relevant one if useContracts returned subset)
  // Since we haven't implemented per-user filtering in useContracts yet (RLS does it securely), 
  // we assume contracts array contains only what this user is allowed to see.
  const myContract = contracts.find(c => c.status === 'active');
  const myNotifications = mockNotifications.filter(n => !n.read);
  const myRenewals = mockRenewalRequests.slice(0, 2);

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
        variant={currentView === 'contract' ? 'secondary' : 'ghost'}
        className="w-full justify-start"
        onClick={() => setCurrentView('contract')}
      >
        <FileText className="w-4 h-4 mr-2" />
        Mon contrat
      </Button>
      <Button
        variant={currentView === 'notifications' ? 'secondary' : 'ghost'}
        className="w-full justify-start"
        onClick={() => setCurrentView('notifications')}
      >
        <Bell className="w-4 h-4 mr-2" />
        Notifications
        {myNotifications.length > 0 && (
          <Badge className="ml-auto" variant="destructive">
            {myNotifications.length}
          </Badge>
        )}
      </Button>
      <Button
        variant={currentView === 'renewals' ? 'secondary' : 'ghost'}
        className="w-full justify-start"
        onClick={() => setCurrentView('renewals')}
      >
        <RefreshCw className="w-4 h-4 mr-2" />
        Mes demandes
      </Button>
    </nav>
  );

  const daysUntilExpiration = myContract ?
    Math.floor((new Date(myContract.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)) : 0;

  return (
    <DashboardLayout
      user={user}
      onLogout={onLogout}
      sidebarContent={sidebarContent}
      accentColor="bg-green-600"
    >
      {/* Overview */}
      {currentView === 'overview' && (
        <div className="space-y-6">
          <div>
            <h1 className="text-gray-900 mb-2">Mon espace salarié</h1>
            <p className="text-gray-600">
              Consultez votre contrat et gérez vos demandes de renouvellement
            </p>
          </div>

          {/* Contract Expiration Alert */}
          {myContract && daysUntilExpiration < 60 && (
            <Card className="border-orange-200 bg-orange-50">
              <CardHeader>
                <div className="flex items-start space-x-3">
                  <AlertCircle className="w-5 h-5 text-orange-600 mt-1" />
                  <div className="flex-1">
                    <CardTitle className="text-orange-900">
                      Votre contrat expire bientôt
                    </CardTitle>
                    <CardDescription className="text-orange-700">
                      Votre contrat CDD se termine dans {daysUntilExpiration} jours le{' '}
                      {new Date(myContract.endDate).toLocaleDateString('fr-FR')}
                    </CardDescription>
                  </div>
                  <Button
                    variant="default"
                    onClick={() => setShowRenewalDialog(true)}
                  >
                    Demander un renouvellement
                  </Button>
                </div>
              </CardHeader>
            </Card>
          )}

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm">Mon contrat</CardTitle>
                <FileText className="w-4 h-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl text-gray-900">
                  {myContract?.status === 'active' ? 'Actif' : 'Inactif'}
                </div>
                <p className="text-xs text-gray-600 mt-1">
                  Expire le {myContract && new Date(myContract.endDate).toLocaleDateString('fr-FR')}
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm">Notifications</CardTitle>
                <Bell className="w-4 h-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl text-gray-900">{myNotifications.length}</div>
                <p className="text-xs text-gray-600 mt-1">
                  Non lues
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm">Demandes de renouvellement</CardTitle>
                <RefreshCw className="w-4 h-4 text-purple-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl text-gray-900">{myRenewals.length}</div>
                <p className="text-xs text-gray-600 mt-1">
                  En cours
                </p>
              </CardContent>
            </Card>
          </div>

          {/* My Contract */}
          {myContract && (
            <Card>
              <CardHeader>
                <CardTitle>Mon contrat CDD</CardTitle>
                <CardDescription>Détails de votre contrat actuel</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Poste</p>
                    <p className="text-gray-900">{myContract.position}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Département</p>
                    <p className="text-gray-900">{myContract.department}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Date de début</p>
                    <p className="text-gray-900">
                      {new Date(myContract.startDate).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Date de fin</p>
                    <p className="text-gray-900">
                      {new Date(myContract.endDate).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Statut</p>
                    <Badge variant={myContract.signed ? 'default' : 'secondary'}>
                      {myContract.signed ? 'Signé' : 'Non signé'}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Jours restants</p>
                    <p className="text-gray-900">{daysUntilExpiration} jours</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Recent Notifications */}
          <Card>
            <CardHeader>
              <CardTitle>Notifications récentes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mockNotifications.slice(0, 3).map((notification) => (
                  <div
                    key={notification.id}
                    className="flex items-start space-x-3 p-3 rounded-lg bg-gray-50"
                  >
                    <Bell className="w-4 h-4 text-gray-400 mt-1" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-gray-900">{notification.title}</p>
                        <Badge
                          variant={notification.priority === 'high' ? 'destructive' : 'secondary'}
                        >
                          {notification.priority === 'high' ? 'Urgent' : 'Normal'}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                      <p className="text-xs text-gray-400 mt-1">
                        {new Date(notification.date).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Notifications View */}
      {currentView === 'notifications' && (
        <div className="space-y-6">
          <div>
            <h1 className="text-gray-900 mb-2">Notifications</h1>
            <p className="text-gray-600">
              Toutes vos notifications et alertes
            </p>
          </div>

          <Card>
            <CardContent className="pt-6">
              <div className="space-y-3">
                {mockNotifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`flex items-start space-x-3 p-4 rounded-lg ${notification.read ? 'bg-gray-50' : 'bg-green-50 border border-green-200'
                      }`}
                  >
                    <Bell className={`w-5 h-5 mt-1 ${notification.read ? 'text-gray-400' : 'text-green-600'}`} />
                    <div className="flex-1">
                      <div className="flex items-start justify-between">
                        <p className="text-gray-900">{notification.title}</p>
                        <div className="flex items-center space-x-2">
                          <Badge
                            variant={notification.priority === 'high' ? 'destructive' : 'secondary'}
                          >
                            {notification.priority === 'high' ? 'Urgent' : 'Normal'}
                          </Badge>
                          {!notification.read && (
                            <Badge variant="default">Nouveau</Badge>
                          )}
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                      <p className="text-xs text-gray-400 mt-2">
                        {new Date(notification.date).toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Contract View */}
      {currentView === 'contract' && myContract && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-gray-900 mb-2">Mon contrat</h1>
              <p className="text-gray-600">
                Détails complets de votre contrat CDD
              </p>
            </div>
            {daysUntilExpiration < 60 && (
              <Button onClick={() => setShowRenewalDialog(true)}>
                <RefreshCw className="w-4 h-4 mr-2" />
                Demander un renouvellement
              </Button>
            )}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Contrat #{myContract.id}</CardTitle>
              <CardDescription>Contrat à durée déterminée</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-600">Nom complet</p>
                      <p className="text-gray-900">{myContract.employeeName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Matricule</p>
                      <p className="text-gray-900">{myContract.employeeId}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Poste</p>
                      <p className="text-gray-900">{myContract.position}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Département</p>
                      <p className="text-gray-900">{myContract.department}</p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-600">Date de début</p>
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <p className="text-gray-900">
                          {new Date(myContract.startDate).toLocaleDateString('fr-FR', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric'
                          })}
                        </p>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Date de fin</p>
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <p className="text-gray-900">
                          {new Date(myContract.endDate).toLocaleDateString('fr-FR', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric'
                          })}
                        </p>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Statut du contrat</p>
                      <Badge variant={myContract.status === 'active' ? 'default' : 'secondary'}>
                        {myContract.status === 'active' ? 'Actif' : myContract.status}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Signature</p>
                      <Badge variant={myContract.signed ? 'default' : 'secondary'}>
                        {myContract.signed ? 'Signé' : 'Non signé'}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="text-gray-900">Durée du contrat</p>
                      <p className="text-sm text-gray-600">
                        {Math.floor((new Date(myContract.endDate).getTime() - new Date(myContract.startDate).getTime()) / (1000 * 60 * 60 * 24))} jours
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-gray-900">Jours restants</p>
                      <p className="text-sm text-gray-600">{daysUntilExpiration} jours</p>
                    </div>
                  </div>
                  {myContract.pdfUrl && (
                    <div className="mt-4 flex justify-end">
                      <Button onClick={() => window.open(myContract.pdfUrl, '_blank')}>
                        <FileText className="w-4 h-4 mr-2" />
                        Télécharger le contrat (PDF)
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Renewal Requests View */}
      {currentView === 'renewals' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-gray-900 mb-2">Mes demandes de renouvellement</h1>
              <p className="text-gray-600">
                Suivez l'état de vos demandes
              </p>
            </div>
            <Button onClick={() => setShowRenewalDialog(true)}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Nouvelle demande
            </Button>
          </div>

          <div className="space-y-4">
            {myRenewals.map((request) => (
              <Card key={request.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Demande #{request.id}</CardTitle>
                    <Badge
                      variant={
                        request.status === 'approved' ? 'default' :
                          request.status === 'refused' ? 'destructive' :
                            'secondary'
                      }
                    >
                      {request.status === 'approved' ? 'Approuvée' :
                        request.status === 'refused' ? 'Refusée' :
                          'En attente'}
                    </Badge>
                  </div>
                  <CardDescription>
                    Demandée le {new Date(request.requestDate).toLocaleDateString('fr-FR')}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-600">Date de fin actuelle</p>
                        <p className="text-gray-900">
                          {new Date(request.currentEndDate).toLocaleDateString('fr-FR')}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Date de fin demandée</p>
                        <p className="text-gray-900">
                          {new Date(request.requestedEndDate).toLocaleDateString('fr-FR')}
                        </p>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Motif de la demande</p>
                      <p className="text-gray-900">{request.reason}</p>
                    </div>
                    {request.reviewedBy && (
                      <div className="pt-3 border-t">
                        <p className="text-sm text-gray-600">
                          Examinée par {request.reviewedBy} le {' '}
                          {request.reviewDate && new Date(request.reviewDate).toLocaleDateString('fr-FR')}
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Renewal Request Dialog */}
      <RenewalRequestDialog
        open={showRenewalDialog}
        onOpenChange={setShowRenewalDialog}
        contract={myContract}
      />
    </DashboardLayout>
  );
}
