import { useState } from 'react';
import { User } from '../../App';
import { DashboardLayout } from '../shared/DashboardLayout';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import {
  FileText,
  RefreshCw,
  Home,
  CheckCircle,
  XCircle,
  Clock
} from 'lucide-react';
import { useContracts } from '../../hooks/useContracts';
import { mockContracts, mockRenewalRequests } from '../../lib/mockData';
import { ContractsTable } from '../contracts/ContractsTable';
import { RenewalRequestReviewDialog } from '../renewals/RenewalRequestReviewDialog';

interface ChefServiceDashboardProps {
  user: User;
  onLogout: () => void;
}

type View = 'overview' | 'contracts' | 'renewals';

export function ChefServiceDashboard({ user, onLogout }: ChefServiceDashboardProps) {
  const [currentView, setCurrentView] = useState<View>('overview');
  const [selectedRequest, setSelectedRequest] = useState<any>(null);

  const { contracts, loading } = useContracts();

  const pendingRequests = mockRenewalRequests.filter(r => r.status === 'pending');
  const approvedRequests = mockRenewalRequests.filter(r => r.status === 'approved');
  const refusedRequests = mockRenewalRequests.filter(r => r.status === 'refused');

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
        Contrats du service
      </Button>
      <Button
        variant={currentView === 'renewals' ? 'secondary' : 'ghost'}
        className="w-full justify-start"
        onClick={() => setCurrentView('renewals')}
      >
        <RefreshCw className="w-4 h-4 mr-2" />
        Demandes de renouvellement
        {pendingRequests.length > 0 && (
          <Badge className="ml-auto" variant="destructive">
            {pendingRequests.length}
          </Badge>
        )}
      </Button>
    </nav>
  );

  return (
    <DashboardLayout
      user={user}
      onLogout={onLogout}
      sidebarContent={sidebarContent}
      accentColor="bg-purple-600"
    >
      {/* Overview */}
      {currentView === 'overview' && (
        <div className="space-y-6">
          <div>
            <h1 className="text-gray-900 mb-2">Chef de Service</h1>
            <p className="text-gray-600">
              Consultez les contrats et validez les demandes de renouvellement
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm">Contrats du service</CardTitle>
                <FileText className="w-4 h-4 text-purple-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl text-gray-900">{loading ? '...' : contracts.length}</div>
                <p className="text-xs text-gray-600 mt-1">
                  Total contrats
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm">En attente</CardTitle>
                <Clock className="w-4 h-4 text-orange-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl text-gray-900">{pendingRequests.length}</div>
                <p className="text-xs text-gray-600 mt-1">
                  Demandes à traiter
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm">Approuvées</CardTitle>
                <CheckCircle className="w-4 h-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl text-gray-900">{approvedRequests.length}</div>
                <p className="text-xs text-gray-600 mt-1">
                  Ce mois-ci
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm">Refusées</CardTitle>
                <XCircle className="w-4 h-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl text-gray-900">{refusedRequests.length}</div>
                <p className="text-xs text-gray-600 mt-1">
                  Ce mois-ci
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Pending Requests */}
          {pendingRequests.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Demandes en attente</CardTitle>
                <CardDescription>
                  Ces demandes nécessitent votre validation
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {pendingRequests.map((request) => (
                    <div
                      key={request.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                    >
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <p className="text-gray-900">{request.employeeName}</p>
                          <Badge variant="secondary">{request.position}</Badge>
                        </div>
                        <p className="text-sm text-gray-600 mb-1">
                          {request.reason}
                        </p>
                        <div className="flex items-center space-x-4 text-xs text-gray-500">
                          <span>Fin actuelle: {new Date(request.currentEndDate).toLocaleDateString('fr-FR')}</span>
                          <span>→</span>
                          <span>Fin demandée: {new Date(request.requestedEndDate).toLocaleDateString('fr-FR')}</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2 ml-4">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setSelectedRequest(request)}
                        >
                          Examiner
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Recent Contracts */}
          <Card>
            <CardHeader>
              <CardTitle>Contrats du service</CardTitle>
              <CardDescription>Contrats CDD de votre équipe</CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div>Chargement...</div>
              ) : (
                <ContractsTable
                  contracts={contracts.slice(0, 5)}
                  accentColor="purple"
                />
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Contracts View */}
      {currentView === 'contracts' && (
        <div className="space-y-6">
          <div>
            <h1 className="text-gray-900 mb-2">Contrats du service</h1>
            <p className="text-gray-600">
              Tous les contrats CDD de votre équipe
            </p>
          </div>

          <Card>
            <CardContent className="pt-6">
              {loading ? (
                <div>Chargement...</div>
              ) : (
                <ContractsTable
                  contracts={contracts}
                  accentColor="purple"
                />
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Renewal Requests View */}
      {currentView === 'renewals' && (
        <div className="space-y-6">
          <div>
            <h1 className="text-gray-900 mb-2">Demandes de renouvellement</h1>
            <p className="text-gray-600">
              Gérez les demandes de renouvellement de votre équipe
            </p>
          </div>

          {/* Pending */}
          {pendingRequests.length > 0 && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>En attente de validation</CardTitle>
                    <CardDescription>
                      {pendingRequests.length} demande(s) à traiter
                    </CardDescription>
                  </div>
                  <Badge variant="secondary">{pendingRequests.length}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {pendingRequests.map((request) => (
                    <div
                      key={request.id}
                      className="p-4 border rounded-lg"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <div className="flex items-center space-x-2 mb-1">
                            <p className="text-gray-900">{request.employeeName}</p>
                            <Badge variant="secondary">{request.position}</Badge>
                          </div>
                          <p className="text-sm text-gray-600">
                            Demande #{request.id} • {request.department}
                          </p>
                        </div>
                        <Badge variant="secondary">
                          <Clock className="w-3 h-3 mr-1" />
                          En attente
                        </Badge>
                      </div>
                      <div className="space-y-2 mb-3">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-gray-600">Date de fin actuelle</p>
                            <p className="text-gray-900">
                              {new Date(request.currentEndDate).toLocaleDateString('fr-FR')}
                            </p>
                          </div>
                          <div>
                            <p className="text-gray-600">Date de fin demandée</p>
                            <p className="text-gray-900">
                              {new Date(request.requestedEndDate).toLocaleDateString('fr-FR')}
                            </p>
                          </div>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Motif</p>
                          <p className="text-sm text-gray-900">{request.reason}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button
                          size="sm"
                          onClick={() => setSelectedRequest(request)}
                        >
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Examiner
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Approved */}
          {approvedRequests.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Demandes approuvées</CardTitle>
                <CardDescription>
                  {approvedRequests.length} demande(s) approuvée(s)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {approvedRequests.map((request) => (
                    <div
                      key={request.id}
                      className="p-4 border border-green-200 bg-green-50 rounded-lg"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <p className="text-gray-900">{request.employeeName}</p>
                            <Badge variant="secondary">{request.position}</Badge>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">
                            {request.reason}
                          </p>
                          <p className="text-xs text-gray-500">
                            Approuvée par {request.reviewedBy} le{' '}
                            {request.reviewDate && new Date(request.reviewDate).toLocaleDateString('fr-FR')}
                          </p>
                        </div>
                        <Badge variant="default">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Approuvée
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Refused */}
          {refusedRequests.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Demandes refusées</CardTitle>
                <CardDescription>
                  {refusedRequests.length} demande(s) refusée(s)
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {refusedRequests.map((request) => (
                    <div
                      key={request.id}
                      className="p-4 border border-red-200 bg-red-50 rounded-lg"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-1">
                            <p className="text-gray-900">{request.employeeName}</p>
                            <Badge variant="secondary">{request.position}</Badge>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">
                            {request.reason}
                          </p>
                          <p className="text-xs text-gray-500">
                            Refusée par {request.reviewedBy} le{' '}
                            {request.reviewDate && new Date(request.reviewDate).toLocaleDateString('fr-FR')}
                          </p>
                        </div>
                        <Badge variant="destructive">
                          <XCircle className="w-3 h-3 mr-1" />
                          Refusée
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Review Dialog */}
      {selectedRequest && (
        <RenewalRequestReviewDialog
          open={!!selectedRequest}
          onOpenChange={(open) => !open && setSelectedRequest(null)}
          request={selectedRequest}
          reviewerName={user.name}
        />
      )}
    </DashboardLayout>
  );
}
