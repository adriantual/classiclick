// API Configuration for Spring Boot Backend
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

// ===== CONFIGURACIÓN DE ENDPOINTS =====
export const apiConfig = {
  baseUrl: API_BASE_URL,
  endpoints: {
    auth: {
      login: '/api/auth/login',
      register: '/api/auth/register',
      logout: '/api/auth/logout',
      refresh: '/api/auth/refresh',
      profile: '/api/users/me'
    },
    classifieds: {
      getAll: '/api/classifieds',
      getById: (id: string) => `/api/classifieds/${id}`,
      getMy: '/api/classifieds/my',
      getPending: '/api/classifieds/pending',
      create: '/api/classifieds',
      update: (id: string) => `/api/classifieds/${id}`,
      delete: (id: string) => `/api/classifieds/${id}`,
      changeStatus: (id: string) => `/api/classifieds/${id}/status`,
      approve: (id: string) => `/api/classifieds/${id}/approve`
    },
    categories: {
      getAll: '/api/categories',
      create: '/api/categories',
      update: (id: string) => `/api/categories/${id}`,
      delete: (id: string) => `/api/categories/${id}`
    },
    users: {
      getProfile: '/api/auth/profile',
      updateProfile: '/api/auth/profile',
      changePassword: '/api/auth/password'
    }
  }
};

// ===== CLIENTE HTTP CON INTERCEPTORES =====
class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    console.log('🚀 Realizando petición a:', url);
    
    const defaultHeaders = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };

    // Agregar token de autorización si existe
    const token = this.getAccessToken();
    if (token) {
      defaultHeaders['Authorization'] = `Bearer ${token}`;
    }

    const config: RequestInit = {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
      credentials: 'include', // Para cookies HttpOnly
    };

    const response = await fetch(url, config);
    console.log('📡 Respuesta recibida:', response.status, response.statusText);
    
    // Log del contenido de la respuesta si hay error
    if (!response.ok) {
      try {
        const errorText = await response.text();
        console.log('❌ Error response body:', errorText);
      } catch (e) {
        console.log('❌ No se pudo leer el body de la respuesta');
      }
    }

    // Manejar refresh token automático
    if (response.status === 401 && endpoint !== '/api/auth/refresh') {
      const refreshed = await this.refreshAccessToken();
      if (refreshed) {
        // Reintentar request original con nuevo token
        config.headers = {
          ...config.headers,
          'Authorization': `Bearer ${this.getAccessToken()}`
        };
        const retryResponse = await fetch(url, config);
        return this.handleResponse<T>(retryResponse);
      } else {
        // Redirigir a login
        this.clearAuth();
        window.location.href = '/login';
        throw new Error('Sesión expirada');
      }
    }

    return this.handleResponse<T>(response);
  }

  private async handleResponse<T>(response: Response): Promise<T> {
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(
        errorData.mensaje || errorData.message || `HTTP Error: ${response.status} ${response.statusText}`
      );
    }

    if (response.status === 204) {
      return {} as T;
    }

    return response.json();
  }

  private getAccessToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('accessToken');
  }

  private setAccessToken(token: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem('accessToken', token);
  }

  private clearAuth(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem('accessToken');
    localStorage.removeItem('currentUser');
  }

  private async refreshAccessToken(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseURL}/api/auth/refresh`, {
        method: 'POST',
        credentials: 'include'
      });

      if (response.ok) {
        const data = await response.json();
        this.setAccessToken(data.accessToken);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  // ===== MÉTODOS PÚBLICOS =====
  async get<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  async post<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async patch<T>(endpoint: string, data?: any): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete<T>(endpoint: string): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

// ===== INSTANCIA GLOBAL =====
export const apiClient = new ApiClient(API_BASE_URL);

// ===== FUNCIÓN DE CONVENIENCIA =====
export async function apiRequest<T>(
  endpoint: string, 
  options: RequestInit = {}
): Promise<T> {
  return apiClient.request<T>(endpoint, options);
}

export default apiClient;