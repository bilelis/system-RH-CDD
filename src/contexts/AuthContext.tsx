import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User as AppUser, UserRole } from '../App';
import { api } from '../lib/api';

interface AuthContextType {
    user: AppUser | null;
    loading: boolean;
    signIn: (email: string, password: string) => Promise<void>;
    signUp: (email: string, password: string, fullName: string, role: UserRole) => Promise<void>;
    signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<AppUser | null>(null);
    const [loading, setLoading] = useState(true);

    // Map backend roles to frontend roles
    const mapRole = (backendRole: string): UserRole => {
        const roleMap: Record<string, UserRole> = {
            'employee': 'salarie',
            'secretary': 'secretaire-srh',
            'manager': 'chef-service',
            'director': 'directeur-srh',
            'admin': 'employe-admin',
        };
        return roleMap[backendRole] || 'salarie';
    };

    // Map frontend roles to backend roles
    const mapRoleToBackend = (frontendRole: UserRole): string => {
        const roleMap: Record<UserRole, string> = {
            'salarie': 'employee',
            'secretaire-srh': 'secretary',
            'chef-service': 'manager',
            'directeur-srh': 'director',
            'employe-admin': 'admin',
        };
        return roleMap[frontendRole] || 'employee';
    };

    useEffect(() => {
        checkAuth();
    }, []);

    const checkAuth = async () => {
        try {
            const token = localStorage.getItem('auth_token');
            if (!token) {
                setLoading(false);
                return;
            }

            const response = await api.verifyToken();

            if (response.success && response.user) {
                setUser({
                    id: response.user.user_id,
                    email: response.user.email,
                    name: response.user.email.split('@')[0], // Fallback
                    role: mapRole(response.user.role),
                });
            } else {
                api.clearToken();
            }
        } finally {
            setLoading(false);
        }
    };

    const signIn = async (email: string, password: string) => {
        try {
            const response = await api.login(email, password);

            if (response.success && response.user) {
                setUser({
                    id: response.user.id,
                    email: response.user.email,
                    name: response.user.name,
                    role: mapRole(response.user.role),
                });
            } else {
                throw new Error(response.message || 'Login failed');
            }
        } catch (error: any) {
            throw new Error(error.message || 'Login failed');
        }
    };

    const signUp = async (email: string, password: string, fullName: string, role: UserRole) => {
        try {
            const backendRole = mapRoleToBackend(role);
            const response = await api.register(email, password, fullName, backendRole);

            if (!response.success) {
                throw new Error(response.message || 'Registration failed');
            }

            // Auto login after registration
            await signIn(email, password);
        } catch (error: any) {
            throw new Error(error.message || 'Registration failed');
        }
    };

    const signOut = async () => {
        try {
            await api.logout();
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            setUser(null);
            api.clearToken();
        }
    };

    return (
        <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
