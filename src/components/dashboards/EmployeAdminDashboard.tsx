import { useState } from 'react';
import { User } from '../../App';
import { DashboardLayout } from '../shared/DashboardLayout';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { 
  Home,
  Users,
  Shield,
  Activity,
  Clock,
  Lock,
  Unlock
} from 'lucide-react';
import { mockUserSessions } from '../../lib/mockData';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';

interface EmployeAdminDashboardProps {
  user: User;
  onLogout: () => void;
}

type View = 'overview' | 'sessions' | 'users';

export function EmployeAdminDashboard({ user, onLogout }: EmployeAdminDashboardProps) {
  const [currentView, setCurrentView] = useState<View>('overview');

  const activeSessions = mockUserSessions.filter(s => s.status === 'active');
  const inactiveSessions = mockUserSessions.filter(s => s.status === 'inactive');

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
        variant={currentView === 'sessions' ? 'secondary' : 'ghost'}
        className="w-full justify-start"
        onClick={() => setCurrentView('sessions')}
      >
        <Activity className="w-4 h-4 mr-2" />
        Sessions actives
      </Button>
      <Button
        variant={currentView === 'users' ? 'secondary' : 'ghost'}
        className="w-full justify-start"
        onClick={() => setCurrentView('users')}
      >
        <Users className="w-4 h-4 mr-2" />
        Gestion des utilisateurs
      </Button>
    </nav>
  );

  return (
    <DashboardLayout
      user={user}
      onLogout={onLogout}
      sidebarContent={sidebarContent}
      accentColor="bg-red-600"
    >
      {/* Overview */}
      {currentView === 'overview' && (
        <div className="space-y-6">
          <div>
            <h1 className="text-gray-900 mb-2">Employé Administrateur</h1>
            <p className="text-gray-600">
              Gestion des sessions utilisateurs et administration du système
            </p>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm">Utilisateurs totaux</CardTitle>
                <Users className="w-4 h-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl text-gray-900">{mockUserSessions.length}</div>
                <p className="text-xs text-gray-600 mt-1">
                  Comptes actifs
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm">Sessions actives</CardTitle>
                <Activity className="w-4 h-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl text-gray-900">{activeSessions.length}</div>
                <p className="text-xs text-gray-600 mt-1">
                  En ligne maintenant
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm">Sessions inactives</CardTitle>
                <Clock className="w-4 h-4 text-gray-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl text-gray-900">{inactiveSessions.length}</div>
                <p className="text-xs text-gray-600 mt-1">
                  Déconnectées
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm">Sécurité</CardTitle>
                <Shield className="w-4 h-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl text-gray-900">100%</div>
                <p className="text-xs text-gray-600 mt-1">
                  Système sécurisé
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Active Sessions */}
          <Card>
            <CardHeader>
              <CardTitle>Sessions actives</CardTitle>
              <CardDescription>
                Utilisateurs actuellement connectés au système
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {activeSessions.map((session) => (
                  <div 
                    key={session.id}
                    className="flex items-center justify-between p-4 border rounded-lg bg-green-50"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center">
                        <Users className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="text-gray-900">{session.userName}</p>
                        <p className="text-sm text-gray-600">{session.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-6">
                      <div className="text-right">
                        <p className="text-sm text-gray-600">Rôle</p>
                        <Badge variant="secondary">{session.role}</Badge>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-600">Dernière activité</p>
                        <p className="text-sm text-gray-900">
                          {new Date(session.lastActivity).toLocaleTimeString('fr-FR')}
                        </p>
                      </div>
                      <Badge variant="default">
                        <Activity className="w-3 h-3 mr-1" />
                        Actif
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* System Status */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>État du système</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-gray-900">Serveur d'authentification</span>
                    </div>
                    <Badge variant="default">Opérationnel</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-gray-900">Base de données</span>
                    </div>
                    <Badge variant="default">Opérationnel</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-gray-900">Système de fichiers</span>
                    </div>
                    <Badge variant="default">Opérationnel</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Activité récente</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <Clock className="w-4 h-4 text-gray-400 mt-1" />
                    <div>
                      <p className="text-sm text-gray-900">Nouvelle connexion</p>
                      <p className="text-xs text-gray-600">Bilel Ayari - Il y a 5 minutes</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Clock className="w-4 h-4 text-gray-400 mt-1" />
                    <div>
                      <p className="text-sm text-gray-900">Déconnexion</p>
                      <p className="text-xs text-gray-600">Sophie Bernard - Il y a 1 heure</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <Clock className="w-4 h-4 text-gray-400 mt-1" />
                    <div>
                      <p className="text-sm text-gray-900">Nouvelle connexion</p>
                      <p className="text-xs text-gray-600">Luc Moreau - Il y a 2 heures</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Sessions View */}
      {currentView === 'sessions' && (
        <div className="space-y-6">
          <div>
            <h1 className="text-gray-900 mb-2">Gestion des sessions</h1>
            <p className="text-gray-600">
              Gérer et surveiller toutes les sessions utilisateurs
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Toutes les sessions</CardTitle>
              <CardDescription>
                Liste complète des sessions utilisateurs
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Utilisateur</TableHead>
                    <TableHead>Rôle</TableHead>
                    <TableHead>Date de connexion</TableHead>
                    <TableHead>Dernière activité</TableHead>
                    <TableHead>Adresse IP</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockUserSessions.map((session) => (
                    <TableRow key={session.id}>
                      <TableCell>
                        <div>
                          <p className="text-gray-900">{session.userName}</p>
                          <p className="text-sm text-gray-600">{session.email}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{session.role}</Badge>
                      </TableCell>
                      <TableCell>
                        {new Date(session.loginDate).toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </TableCell>
                      <TableCell>
                        {new Date(session.lastActivity).toLocaleDateString('fr-FR', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </TableCell>
                      <TableCell className="text-gray-600">
                        {session.ipAddress}
                      </TableCell>
                      <TableCell>
                        <Badge 
                          variant={session.status === 'active' ? 'default' : 'secondary'}
                        >
                          {session.status === 'active' ? 'Actif' : 'Inactif'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {session.status === 'active' && (
                          <Button size="sm" variant="destructive">
                            <Lock className="w-3 h-3 mr-1" />
                            Terminer
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Users Management View */}
      {currentView === 'users' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-gray-900 mb-2">Gestion des utilisateurs</h1>
              <p className="text-gray-600">
                Gérer les comptes et les permissions utilisateurs
              </p>
            </div>
            <Button>
              <Users className="w-4 h-4 mr-2" />
              Ajouter un utilisateur
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {mockUserSessions.map((session) => (
              <Card key={session.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center">
                        <Users className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <CardTitle className="text-base">{session.userName}</CardTitle>
                        <CardDescription>{session.email}</CardDescription>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-gray-600">Rôle</p>
                      <Badge variant="secondary">{session.role}</Badge>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">ID utilisateur</p>
                      <p className="text-sm text-gray-900">{session.userId}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Statut du compte</p>
                      <Badge variant={session.status === 'active' ? 'default' : 'secondary'}>
                        {session.status === 'active' ? 'Actif' : 'Inactif'}
                      </Badge>
                    </div>
                    <div className="pt-3 border-t flex space-x-2">
                      <Button size="sm" variant="outline" className="flex-1">
                        <Shield className="w-3 h-3 mr-1" />
                        Permissions
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1">
                        {session.status === 'active' ? (
                          <>
                            <Lock className="w-3 h-3 mr-1" />
                            Verrouiller
                          </>
                        ) : (
                          <>
                            <Unlock className="w-3 h-3 mr-1" />
                            Déverrouiller
                          </>
                        )}
                      </Button>
                    </div>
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
