import { useState } from 'react';
import { User } from '../../App';
import { DashboardLayout } from '../shared/DashboardLayout';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { 
  Home,
  TrendingUp,
  Users,
  FileText,
  RefreshCw,
  BarChart3,
  PieChart
} from 'lucide-react';
import { mockStatistics, mockRenewalRequests } from '../../lib/mockData';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart as RechartsPC, Pie, Cell, Legend } from 'recharts';

interface DirecteurSRHDashboardProps {
  user: User;
  onLogout: () => void;
}

type View = 'overview' | 'statistics' | 'renewals';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

export function DirecteurSRHDashboard({ user, onLogout }: DirecteurSRHDashboardProps) {
  const [currentView, setCurrentView] = useState<View>('overview');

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
        variant={currentView === 'statistics' ? 'secondary' : 'ghost'}
        className="w-full justify-start"
        onClick={() => setCurrentView('statistics')}
      >
        <BarChart3 className="w-4 h-4 mr-2" />
        Statistiques RH
      </Button>
      <Button
        variant={currentView === 'renewals' ? 'secondary' : 'ghost'}
        className="w-full justify-start"
        onClick={() => setCurrentView('renewals')}
      >
        <RefreshCw className="w-4 h-4 mr-2" />
        Demandes de renouvellement
      </Button>
    </nav>
  );

  return (
    <DashboardLayout
      user={user}
      onLogout={onLogout}
      sidebarContent={sidebarContent}
      accentColor="bg-orange-600"
    >
      {/* Overview */}
      {currentView === 'overview' && (
        <div className="space-y-6">
          <div>
            <h1 className="text-gray-900 mb-2">Directeur SRH</h1>
            <p className="text-gray-600">
              Vue d'ensemble des ressources humaines et statistiques
            </p>
          </div>

          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm">Total Contrats</CardTitle>
                <FileText className="w-4 h-4 text-orange-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl text-gray-900">{mockStatistics.totalContracts}</div>
                <p className="text-xs text-gray-600 mt-1">
                  {mockStatistics.activeContracts} actifs
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm">Expirations proches</CardTitle>
                <TrendingUp className="w-4 h-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl text-gray-900">{mockStatistics.expiringSoon}</div>
                <p className="text-xs text-gray-600 mt-1">
                  Dans les 60 jours
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm">Demandes de renouvellement</CardTitle>
                <RefreshCw className="w-4 h-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl text-gray-900">{mockStatistics.renewalRequests}</div>
                <p className="text-xs text-gray-600 mt-1">
                  {mockStatistics.pendingRequests} en attente
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm">Nouvelles recrues</CardTitle>
                <Users className="w-4 h-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl text-gray-900">{mockStatistics.newEmployees}</div>
                <p className="text-xs text-gray-600 mt-1">
                  Ce mois-ci
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Monthly Contracts Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Contrats mensuels 2024</CardTitle>
                <CardDescription>Nouveaux contrats par mois</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={mockStatistics.monthlyContracts}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#f97316" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Department Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Distribution par département</CardTitle>
                <CardDescription>Répartition des contrats</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <RechartsPC>
                    <Pie
                      data={mockStatistics.departments}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="count"
                    >
                      {mockStatistics.departments.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </RechartsPC>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Renewal Status */}
          <Card>
            <CardHeader>
              <CardTitle>État des demandes de renouvellement</CardTitle>
              <CardDescription>
                Vue d'ensemble des demandes
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-yellow-800">En attente</p>
                      <p className="text-2xl text-yellow-900">{mockStatistics.pendingRequests}</p>
                    </div>
                    <RefreshCw className="w-8 h-8 text-yellow-600" />
                  </div>
                </div>
                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-green-800">Approuvées</p>
                      <p className="text-2xl text-green-900">{mockStatistics.approvedRequests}</p>
                    </div>
                    <TrendingUp className="w-8 h-8 text-green-600" />
                  </div>
                </div>
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-red-800">Refusées</p>
                      <p className="text-2xl text-red-900">{mockStatistics.refusedRequests}</p>
                    </div>
                    <FileText className="w-8 h-8 text-red-600" />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Statistics View */}
      {currentView === 'statistics' && (
        <div className="space-y-6">
          <div>
            <h1 className="text-gray-900 mb-2">Statistiques RH</h1>
            <p className="text-gray-600">
              Analyses détaillées et indicateurs de performance
            </p>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="border-l-4 border-l-blue-500">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-gray-600">Contrats totaux</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl text-gray-900">{mockStatistics.totalContracts}</div>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-l-green-500">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-gray-600">Contrats actifs</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl text-gray-900">{mockStatistics.activeContracts}</div>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-l-orange-500">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-gray-600">Expirations proches</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl text-gray-900">{mockStatistics.expiringSoon}</div>
              </CardContent>
            </Card>
            <Card className="border-l-4 border-l-purple-500">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm text-gray-600">Nouvelles recrues</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl text-gray-900">{mockStatistics.newEmployees}</div>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Charts */}
          <Card>
            <CardHeader>
              <CardTitle>Évolution des contrats 2024</CardTitle>
              <CardDescription>
                Nombre de nouveaux contrats par mois
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={mockStatistics.monthlyContracts}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#f97316" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Department Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Statistiques par département</CardTitle>
                <CardDescription>
                  Nombre de contrats par département
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockStatistics.departments.map((dept, index) => (
                    <div key={dept.name}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-900">{dept.name}</span>
                        <span className="text-sm text-gray-600">{dept.count} contrats</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="h-2 rounded-full"
                          style={{
                            width: `${(dept.count / mockStatistics.totalContracts) * 100}%`,
                            backgroundColor: COLORS[index % COLORS.length]
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Renewal Statistics */}
            <Card>
              <CardHeader>
                <CardTitle>Statistiques de renouvellement</CardTitle>
                <CardDescription>
                  État des demandes de renouvellement
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="text-sm text-gray-600">Total des demandes</p>
                      <p className="text-2xl text-gray-900">{mockStatistics.renewalRequests}</p>
                    </div>
                    <RefreshCw className="w-8 h-8 text-gray-400" />
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="text-center p-3 bg-yellow-50 rounded-lg">
                      <p className="text-xs text-yellow-800">En attente</p>
                      <p className="text-xl text-yellow-900">{mockStatistics.pendingRequests}</p>
                    </div>
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <p className="text-xs text-green-800">Approuvées</p>
                      <p className="text-xl text-green-900">{mockStatistics.approvedRequests}</p>
                    </div>
                    <div className="text-center p-3 bg-red-50 rounded-lg">
                      <p className="text-xs text-red-800">Refusées</p>
                      <p className="text-xl text-red-900">{mockStatistics.refusedRequests}</p>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Taux d'approbation</p>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className="bg-green-500 h-3 rounded-full"
                        style={{
                          width: `${(mockStatistics.approvedRequests / mockStatistics.renewalRequests) * 100}%`
                        }}
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {((mockStatistics.approvedRequests / mockStatistics.renewalRequests) * 100).toFixed(0)}% approuvées
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Renewal Requests View */}
      {currentView === 'renewals' && (
        <div className="space-y-6">
          <div>
            <h1 className="text-gray-900 mb-2">Demandes de renouvellement</h1>
            <p className="text-gray-600">
              Consulter toutes les demandes de renouvellement
            </p>
          </div>

          <div className="space-y-4">
            {mockRenewalRequests.map((request) => (
              <Card key={request.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center space-x-2">
                        <CardTitle>{request.employeeName}</CardTitle>
                        <Badge variant="secondary">{request.position}</Badge>
                      </div>
                      <CardDescription>
                        Demande #{request.id} • {request.department}
                      </CardDescription>
                    </div>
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
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">Date de demande</p>
                        <p className="text-gray-900">
                          {new Date(request.requestDate).toLocaleDateString('fr-FR')}
                        </p>
                      </div>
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
                      <p className="text-sm text-gray-600">Motif de la demande</p>
                      <p className="text-sm text-gray-900">{request.reason}</p>
                    </div>
                    {request.reviewedBy && (
                      <div className="pt-3 border-t">
                        <p className="text-sm text-gray-600">
                          Examinée par {request.reviewedBy} le{' '}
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
    </DashboardLayout>
  );
}
