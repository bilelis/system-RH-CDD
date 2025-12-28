export interface Contract {
  id: string;
  employeeName: string;
  employeeId: string;
  position: string;
  startDate: string;
  endDate: string;
  status: 'draft' | 'active' | 'expired' | 'renewed';
  signed: boolean;
  department: string;
  pdfUrl?: string; // URL to the signed PDF
}

export interface RenewalRequest {
  id: string;
  contractId: string;
  employeeName: string;
  employeeId: string;
  position: string;
  currentEndDate: string;
  requestedEndDate: string;
  reason: string;
  status: 'pending' | 'approved' | 'refused';
  requestDate: string;
  reviewedBy?: string;
  reviewDate?: string;
  department: string;
}

export interface Notification {
  id: string;
  type: 'expiration' | 'renewal' | 'contract' | 'system';
  title: string;
  message: string;
  date: string;
  read: boolean;
  priority: 'low' | 'medium' | 'high';
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  position: string;
  department: string;
  startDate: string;
  contractType: 'CDD' | 'CDI';
  status: 'active' | 'inactive';
  phone?: string;
  address?: string;
  birthDate?: string;
  educationLevel?: string;
  specialty?: string;
}

export interface UserSession {
  id: string;
  userId: string;
  userName: string;
  email: string;
  role: string;
  loginDate: string;
  lastActivity: string;
  ipAddress: string;
  status: 'active' | 'inactive';
}

// Mock Contracts
export const mockContracts: Contract[] = [
  {
    id: 'CTR-001',
    employeeName: 'Jean Martin',
    employeeId: 'EMP-2024-001',
    position: 'Développeur Frontend',
    startDate: '2024-01-15',
    endDate: '2024-12-31',
    status: 'active',
    signed: true,
    department: 'IT',
  },
  {
    id: 'CTR-002',
    employeeName: 'Claire Dupont',
    employeeId: 'EMP-2024-002',
    position: 'Chef de Projet',
    startDate: '2024-02-01',
    endDate: '2024-11-30',
    status: 'active',
    signed: true,
    department: 'Gestion',
  },
  {
    id: 'CTR-003',
    employeeName: 'Thomas Leroy',
    employeeId: 'EMP-2024-003',
    position: 'Analyste RH',
    startDate: '2024-03-01',
    endDate: '2025-02-28',
    status: 'active',
    signed: true,
    department: 'RH',
  },
  {
    id: 'CTR-004',
    employeeName: 'Sophie Bernard',
    employeeId: 'EMP-2024-004',
    position: 'Assistante Administrative',
    startDate: '2024-01-10',
    endDate: '2024-12-15',
    status: 'active',
    signed: false,
    department: 'Administration',
  },
  {
    id: 'CTR-005',
    employeeName: 'Marc Dubois',
    employeeId: 'EMP-2023-015',
    position: 'Technicien Support',
    startDate: '2023-06-01',
    endDate: '2024-05-31',
    status: 'expired',
    signed: true,
    department: 'IT',
  },
];

// Mock Renewal Requests
export const mockRenewalRequests: RenewalRequest[] = [
  {
    id: 'REN-001',
    contractId: 'CTR-002',
    employeeName: 'Claire Dupont',
    employeeId: 'EMP-2024-002',
    position: 'Chef de Projet',
    currentEndDate: '2024-11-30',
    requestedEndDate: '2025-11-30',
    reason: 'Projet en cours nécessite une prolongation d\'un an',
    status: 'pending',
    requestDate: '2024-10-15',
    department: 'Gestion',
  },
  {
    id: 'REN-002',
    contractId: 'CTR-001',
    employeeName: 'Jean Martin',
    employeeId: 'EMP-2024-001',
    position: 'Développeur Frontend',
    currentEndDate: '2024-12-31',
    requestedEndDate: '2025-12-31',
    reason: 'Performance excellente, demande de renouvellement',
    status: 'approved',
    requestDate: '2024-11-01',
    reviewedBy: 'Pierre Lefebvre',
    reviewDate: '2024-11-05',
    department: 'IT',
  },
  {
    id: 'REN-003',
    contractId: 'CTR-005',
    employeeName: 'Marc Dubois',
    employeeId: 'EMP-2023-015',
    position: 'Technicien Support',
    currentEndDate: '2024-05-31',
    requestedEndDate: '2025-05-31',
    reason: 'Compétences nécessaires pour support technique',
    status: 'refused',
    requestDate: '2024-04-20',
    reviewedBy: 'Sophie Bernard',
    reviewDate: '2024-04-25',
    department: 'IT',
  },
];

// Mock Notifications
export const mockNotifications: Notification[] = [
  {
    id: 'NOT-001',
    type: 'expiration',
    title: 'Contrat arrivant à expiration',
    message: 'Votre contrat CDD expire le 31 décembre 2024',
    date: '2024-11-10',
    read: false,
    priority: 'high',
  },
  {
    id: 'NOT-002',
    type: 'renewal',
    title: 'Demande de renouvellement approuvée',
    message: 'Votre demande de renouvellement a été approuvée par votre chef de service',
    date: '2024-11-05',
    read: false,
    priority: 'high',
  },
  {
    id: 'NOT-003',
    type: 'contract',
    title: 'Nouveau contrat disponible',
    message: 'Un nouveau contrat CDD est prêt à être signé',
    date: '2024-11-01',
    read: true,
    priority: 'medium',
  },
  {
    id: 'NOT-004',
    type: 'system',
    title: 'Maintenance planifiée',
    message: 'Le système sera en maintenance le 20 novembre de 22h à 00h',
    date: '2024-10-28',
    read: true,
    priority: 'low',
  },
];

// Mock Employees
export const mockEmployees: Employee[] = [
  {
    id: 'EMP-2024-001',
    name: 'Jean Martin',
    email: 'jean.martin@congelem.fr',
    position: 'Développeur Frontend',
    department: 'IT',
    startDate: '2024-01-15',
    contractType: 'CDD',
    status: 'active',
  },
  {
    id: 'EMP-2024-002',
    name: 'Claire Dupont',
    email: 'claire.dupont@congelem.fr',
    position: 'Chef de Projet',
    department: 'Gestion',
    startDate: '2024-02-01',
    contractType: 'CDD',
    status: 'active',
  },
  {
    id: 'EMP-2024-003',
    name: 'Thomas Leroy',
    email: 'thomas.leroy@congelem.fr',
    position: 'Analyste RH',
    department: 'RH',
    startDate: '2024-03-01',
    contractType: 'CDD',
    status: 'active',
  },
  {
    id: 'EMP-2024-004',
    name: 'Sophie Bernard',
    email: 'sophie.bernard@congelem.fr',
    position: 'Assistante Administrative',
    department: 'Administration',
    startDate: '2024-01-10',
    contractType: 'CDD',
    status: 'active',
  },
  {
    id: 'EMP-2023-015',
    name: 'Marc Dubois',
    email: 'marc.dubois@congelem.fr',
    position: 'Technicien Support',
    department: 'IT',
    startDate: '2023-06-01',
    contractType: 'CDD',
    status: 'inactive',
  },
];

// Mock User Sessions
export const mockUserSessions: UserSession[] = [
  {
    id: 'SES-001',
    userId: 'USR-001',
    userName: 'Bilel Ayari',
    email: 'secretaire@congelem.fr',
    role: 'Secrétaire SRH',
    loginDate: '2024-11-15 08:30:00',
    lastActivity: '2024-11-15 14:22:00',
    ipAddress: '192.168.1.10',
    status: 'active',
  },
  {
    id: 'SES-002',
    userId: 'USR-002',
    userName: 'Jean Martin',
    email: 'salarie@congelem.fr',
    role: 'Salarié',
    loginDate: '2024-11-15 09:15:00',
    lastActivity: '2024-11-15 13:45:00',
    ipAddress: '192.168.1.25',
    status: 'active',
  },
  {
    id: 'SES-003',
    userId: 'USR-003',
    userName: 'Pierre Lefebvre',
    email: 'chef@congelem.fr',
    role: 'Chef de Service',
    loginDate: '2024-11-15 08:00:00',
    lastActivity: '2024-11-15 12:30:00',
    ipAddress: '192.168.1.15',
    status: 'active',
  },
  {
    id: 'SES-004',
    userId: 'USR-004',
    userName: 'Sophie Bernard',
    email: 'directeur@congelem.fr',
    role: 'Directeur SRH',
    loginDate: '2024-11-14 16:20:00',
    lastActivity: '2024-11-14 18:00:00',
    ipAddress: '192.168.1.5',
    status: 'inactive',
  },
  {
    id: 'SES-005',
    userId: 'USR-005',
    userName: 'Luc Moreau',
    email: 'admin@congelem.fr',
    role: 'Employé Administrateur',
    loginDate: '2024-11-15 07:45:00',
    lastActivity: '2024-11-15 14:50:00',
    ipAddress: '192.168.1.2',
    status: 'active',
  },
];

// Statistics data
export const mockStatistics = {
  totalContracts: 45,
  activeContracts: 38,
  expiringSoon: 7,
  renewalRequests: 12,
  pendingRequests: 5,
  approvedRequests: 6,
  refusedRequests: 1,
  newEmployees: 8,
  departments: [
    { name: 'IT', count: 15 },
    { name: 'RH', count: 8 },
    { name: 'Gestion', count: 12 },
    { name: 'Administration', count: 10 },
  ],
  monthlyContracts: [
    { month: 'Jan', count: 5 },
    { month: 'Fév', count: 7 },
    { month: 'Mar', count: 6 },
    { month: 'Avr', count: 8 },
    { month: 'Mai', count: 4 },
    { month: 'Juin', count: 5 },
    { month: 'Juil', count: 3 },
    { month: 'Août', count: 2 },
    { month: 'Sep', count: 6 },
    { month: 'Oct', count: 7 },
    { month: 'Nov', count: 8 },
  ],
};
