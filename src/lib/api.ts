// API client for PHP backend
const API_URL = (import.meta as any).env?.VITE_API_URL || 'http://localhost/backend/api';

class ApiClient {
    private token: string | null = null;

    constructor() {
        this.token = localStorage.getItem('auth_token');
    }

    setToken(token: string) {
        this.token = token;
        localStorage.setItem('auth_token', token);
    }

    clearToken() {
        this.token = null;
        localStorage.removeItem('auth_token');
    }

    private async request(endpoint: string, options: RequestInit = {}) {
        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
            ...(options.headers as Record<string, string>),
        };

        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }

        const response = await fetch(`${API_URL}/${endpoint}`, {
            ...options,
            headers,
        });

        // Try to parse JSON response, but handle cases where response is not JSON
        let data;
        try {
            data = await response.json();
        } catch (e) {
            // If response is not JSON, create a default error response
            throw new Error(`Request failed with status ${response.status}`);
        }

        if (!response.ok) {
            throw new Error(data.message || `Request failed with status ${response.status}`);
        }

        return data;
    }

    // Auth endpoints
    async register(email: string, password: string, fullName: string, role: string) {
        return this.request('auth.php?action=register', {
            method: 'POST',
            body: JSON.stringify({ email, password, fullName, role }),
        });
    }

    async login(email: string, password: string) {
        const data = await this.request('auth.php?action=login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });

        if (data.success && data.token) {
            this.setToken(data.token);
        }

        return data;
    }

    async logout() {
        const data = await this.request('auth.php?action=logout', {
            method: 'POST',
        });
        this.clearToken();
        return data;
    }

    async verifyToken() {
        try {
            return await this.request('auth.php');
        } catch (error) {
            // Return a specific response for failed token verification
            return { success: false, message: 'Invalid token' };
        }
    }

    // Contracts endpoints
    async getContracts() {
        return this.request('contracts.php');
    }

    async createContract(contractData: any) {
        return this.request('contracts.php', {
            method: 'POST',
            body: JSON.stringify(contractData),
        });
    }

    // Employees endpoints
    async getEmployees() {
        return this.request('employees.php');
    }

    async createEmployee(employeeData: any) {
        return this.request('employees.php', {
            method: 'POST',
            body: JSON.stringify(employeeData),
        });
    }

    // Renewals endpoints
    async getRenewals() {
        return this.request('renewals.php');
    }

    async createRenewal(renewalData: any) {
        return this.request('renewals.php', {
            method: 'POST',
            body: JSON.stringify(renewalData),
        });
    }

    async updateRenewal(id: string, status: string, comment?: string) {
        return this.request('renewals.php', {
            method: 'PUT',
            body: JSON.stringify({ id, status, comment }),
        });
    }
}

export const api = new ApiClient();
