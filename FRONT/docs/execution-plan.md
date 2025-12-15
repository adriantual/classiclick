# 🚀 Plan de Ejecución - Integración Frontend con Backend Spring Boot

## 📋 Resumen del Plan

Este plan divide la integración en **4 etapas principales** con **fases específicas** que no tocan más de 3 archivos cada una. Cada fase tiene instrucciones claras y no ambiguas para ejecución directa.

---

## 🎯 **ETAPA 1: FUNDACIÓN Y TIPOS**

### **FASE 1.1: Actualizar Tipos Base**
**Archivos a modificar:** `shared/api.ts`

**Objetivo:** Actualizar tipos TypeScript para coincidir con la API del backend

**Instrucciones específicas:**

1. **Reemplazar completamente** el contenido de `shared/api.ts` con:

```typescript
/**
 * Tipos compartidos entre frontend y Spring Boot backend
 * Basado en la documentación de API v2
 */

// ===== TIPOS BASE =====
export interface User {
  id: string;
  nombre: string;
  apellido: string;
  correo: string;
  telefono: string;
  nombreUsuario: string;
  rol: 'VENDEDOR' | 'ADMIN';
  createdAt: string;
  updatedAt?: string;
}

export interface Categoria {
  id: string;
  nombre: string;
  createdAt: string;
  updatedAt: string;
  cantidadClasificados: number;
}

export interface Clasificado {
  id: string;
  nombre: string;
  descripcion: string;
  precioDecimal: number;
  moneda: 'ARS';
  imagenUrl?: string;
  estado: 'ACTIVO' | 'VENDIDO' | 'PENDIENTE_A_CONFIRMAR' | 'DESACTIVADO';
  categoriaId: string;
  categoria: {
    id: string;
    nombre: string;
  };
  usuarioId: string;
  usuario: {
    id: string;
    nombre: string;
    apellido: string;
    nombreUsuario: string;
  };
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

// ===== TIPOS DE PAGINACIÓN =====
export interface PaginatedResponse<T> {
  contenido: T[];
  totalElementos: number;
  paginaActual: number;
  totalPaginas: number;
  esPrimera: boolean;
  esUltima: boolean;
}

export type ClasificadoListResponse = PaginatedResponse<Clasificado>;
export type CategoriaListResponse = Categoria[];

// ===== TIPOS DE REQUEST =====
export interface RegisterRequest {
  nombre: string;
  apellido: string;
  correo: string;
  contraseña: string;
  telefono: string;
  nombreUsuario: string;
}

export interface LoginRequest {
  correoOUsuario: string;
  contraseña: string;
}

export interface CreateClasificadoRequest {
  nombre: string;
  descripcion: string;
  precioDecimal: number;
  categoriaId: string;
  imagenUrl?: string;
}

export interface UpdateClasificadoRequest {
  nombre?: string;
  descripcion?: string;
  precioDecimal?: number;
  categoriaId?: string;
  imagenUrl?: string;
}

export interface ChangeStatusRequest {
  estado: 'VENDIDO' | 'DESACTIVADO';
}

export interface CreateCategoriaRequest {
  nombre: string;
}

export interface UpdateCategoriaRequest {
  nombre: string;
}

export interface UpdateUserRequest {
  nombre?: string;
  apellido?: string;
  telefono?: string;
  nombreUsuario?: string;
}

export interface ChangePasswordRequest {
  contraseñaActual: string;
  nuevaContraseña: string;
}

// ===== TIPOS DE RESPONSE =====
export interface OperationResponse {
  mensaje: string;
  exito: boolean;
}

export interface ClasificadoOperationResponse extends OperationResponse {
  clasificado?: Clasificado;
}

export interface CategoriaOperationResponse extends OperationResponse {
  categoria?: Categoria;
}

export interface UpdateResponse extends OperationResponse {
  usuario?: User;
}

export interface TokensResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

// ===== TIPOS DE ERROR =====
export interface ValidationError {
  error: string;
  detalles: Array<{
    campo: string;
    message: string;
  }>;
}

export interface AuthError {
  exito: false;
  mensaje: string;
}

export interface ForbiddenError {
  mensaje: string;
  exito: false;
}

export interface ConflictError {
  mensaje: string;
  exito: false;
}
```

**Verificación:** Ejecutar `pnpm typecheck` - debe pasar sin errores.

---

### **FASE 1.2: Configurar Cliente HTTP Base**
**Archivos a modificar:** `lib/api.ts`

**Objetivo:** Configurar cliente HTTP con interceptores para JWT y refresh token

**Instrucciones específicas:**

1. **Reemplazar completamente** el contenido de `lib/api.ts` con:

```typescript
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
      getProfile: '/api/users/me',
      updateProfile: '/api/users/me',
      changePassword: '/api/users/me/password'
    }
  }
};

// ===== CLIENTE HTTP CON INTERCEPTORES =====
class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    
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
```

**Verificación:** Ejecutar `pnpm typecheck` - debe pasar sin errores.

---

## 🔐 **ETAPA 2: SERVICIOS DE AUTENTICACIÓN**

### **FASE 2.1: Actualizar AuthService**
**Archivos a modificar:** `lib/services/authService.ts`

**Objetivo:** Implementar autenticación compatible con el backend Spring Boot

**Instrucciones específicas:**

1. **Reemplazar completamente** el contenido de `lib/services/authService.ts` con:

```typescript
import { 
  LoginRequest, 
  RegisterRequest, 
  User,
  UpdateUserRequest,
  ChangePasswordRequest,
  UpdateResponse,
  TokensResponse
} from '@shared/api';
import { apiClient, apiConfig } from '@/lib/api';

export class AuthService {
  // ===== AUTENTICACIÓN =====
  static async login(credentials: LoginRequest): Promise<User> {
    const response = await apiClient.post<User>(apiConfig.endpoints.auth.login, credentials);
    
    // El backend maneja automáticamente las cookies HttpOnly
    // Solo necesitamos almacenar el usuario
    AuthService.storeUser(response);
    
    return response;
  }

  static async register(userData: RegisterRequest): Promise<User> {
    return apiClient.post<User>(apiConfig.endpoints.auth.register, userData);
  }

  static async logout(): Promise<void> {
    try {
      await apiClient.post(apiConfig.endpoints.auth.logout);
    } finally {
      AuthService.clearAuth();
    }
  }

  // ===== GESTIÓN DE USUARIO =====
  static async getProfile(): Promise<User> {
    return apiClient.get<User>(apiConfig.endpoints.users.getProfile);
  }

  static async updateProfile(userData: UpdateUserRequest): Promise<UpdateResponse> {
    return apiClient.patch<UpdateResponse>(apiConfig.endpoints.users.updateProfile, userData);
  }

  static async changePassword(passwordData: ChangePasswordRequest): Promise<UpdateResponse> {
    return apiClient.patch<UpdateResponse>(apiConfig.endpoints.users.changePassword, passwordData);
  }

  // ===== GESTIÓN DE TOKENS =====
  static getAccessToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('accessToken');
  }

  static setAccessToken(token: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem('accessToken', token);
  }

  static clearAuth(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem('accessToken');
    localStorage.removeItem('currentUser');
  }

  // ===== GESTIÓN DE USUARIO EN STORAGE =====
  static getUser(): User | null {
    if (typeof window === 'undefined') return null;
    const userStr = localStorage.getItem('currentUser');
    if (!userStr) return null;
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  }

  static storeUser(user: User): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem('currentUser', JSON.stringify(user));
  }

  // ===== UTILIDADES =====
  static isAuthenticated(): boolean {
    const token = AuthService.getAccessToken();
    if (!token) return false;
    // TODO: Agregar verificación de expiración del token
    return true;
  }

  static hasRole(role: string): boolean {
    const user = AuthService.getUser();
    if (!user) return false;
    return user.rol.toLowerCase() === role.toLowerCase();
  }

  static isAdmin(): boolean {
    return AuthService.hasRole('ADMIN');
  }

  static isVendedor(): boolean {
    return AuthService.hasRole('VENDEDOR');
  }

  static getLoggedUser(): User | null {
    return AuthService.getUser();
  }

  static getFullName(): string {
    const user = AuthService.getUser();
    if (!user) return '';
    return `${user.nombre} ${user.apellido}`;
  }
}

export default AuthService;
```

**Verificación:** Ejecutar `pnpm typecheck` - debe pasar sin errores.

---

### **FASE 2.2: Crear Hook de Autenticación**
**Archivos a modificar:** `hooks/useAuth.ts`

**Objetivo:** Crear hook React para manejo de estado de autenticación

**Instrucciones específicas:**

1. **Crear archivo** `hooks/useAuth.ts` con el siguiente contenido:

```typescript
import { useState, useEffect, useCallback } from 'react';
import { User, LoginRequest, RegisterRequest } from '@shared/api';
import AuthService from '@/lib/services/authService';

interface UseAuthReturn {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isVendedor: boolean;
  login: (credentials: LoginRequest) => Promise<User>;
  register: (userData: RegisterRequest) => Promise<User>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

export const useAuth = (): UseAuthReturn => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // ===== VERIFICAR AUTENTICACIÓN INICIAL =====
  useEffect(() => {
    const checkAuth = async () => {
      try {
        if (AuthService.isAuthenticated()) {
          const userData = await AuthService.getProfile();
          setUser(userData);
          AuthService.storeUser(userData);
        }
      } catch (error) {
        console.error('Error verificando autenticación:', error);
        AuthService.clearAuth();
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  // ===== FUNCIONES DE AUTENTICACIÓN =====
  const login = useCallback(async (credentials: LoginRequest): Promise<User> => {
    try {
      const userData = await AuthService.login(credentials);
      setUser(userData);
      return userData;
    } catch (error) {
      setUser(null);
      throw error;
    }
  }, []);

  const register = useCallback(async (userData: RegisterRequest): Promise<User> => {
    try {
      const newUser = await AuthService.register(userData);
      setUser(newUser);
      return newUser;
    } catch (error) {
      setUser(null);
      throw error;
    }
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    try {
      await AuthService.logout();
    } finally {
      setUser(null);
    }
  }, []);

  const refreshUser = useCallback(async (): Promise<void> => {
    try {
      if (AuthService.isAuthenticated()) {
        const userData = await AuthService.getProfile();
        setUser(userData);
        AuthService.storeUser(userData);
      }
    } catch (error) {
      console.error('Error refrescando usuario:', error);
      setUser(null);
    }
  }, []);

  return {
    user,
    loading,
    isAuthenticated: !!user,
    isAdmin: AuthService.isAdmin(),
    isVendedor: AuthService.isVendedor(),
    login,
    register,
    logout,
    refreshUser,
  };
};

export default useAuth;
```

**Verificación:** Ejecutar `pnpm typecheck` - debe pasar sin errores.

---

## 📋 **ETAPA 3: SERVICIOS DE CLASIFICADOS**

### **FASE 3.1: Actualizar ListingsService**
**Archivos a modificar:** `lib/services/listingsService.ts`

**Objetivo:** Implementar servicios de clasificados compatibles con el backend

**Instrucciones específicas:**

1. **Reemplazar completamente** el contenido de `lib/services/listingsService.ts` con:

```typescript
import { 
  Clasificado, 
  ClasificadoListResponse,
  CreateClasificadoRequest,
  UpdateClasificadoRequest,
  ChangeStatusRequest,
  ClasificadoOperationResponse
} from '@shared/api';
import { apiClient, apiConfig } from '@/lib/api';

export class ClassifiedsService {
  // ===== OBTENER CLASIFICADOS =====
  static async getAll(page = 0, size = 10): Promise<ClasificadoListResponse> {
    const params = new URLSearchParams({
      page: page.toString(),
      size: size.toString(),
    });
    
    return apiClient.get<ClasificadoListResponse>(
      `${apiConfig.endpoints.classifieds.getAll}?${params}`
    );
  }

  static async getById(id: string): Promise<Clasificado> {
    return apiClient.get<Clasificado>(apiConfig.endpoints.classifieds.getById(id));
  }

  static async getMy(page = 0, size = 10): Promise<ClasificadoListResponse> {
    const params = new URLSearchParams({
      page: page.toString(),
      size: size.toString(),
    });
    
    return apiClient.get<ClasificadoListResponse>(
      `${apiConfig.endpoints.classifieds.getMy}?${params}`
    );
  }

  static async getPending(page = 0, size = 10): Promise<ClasificadoListResponse> {
    const params = new URLSearchParams({
      page: page.toString(),
      size: size.toString(),
    });
    
    return apiClient.get<ClasificadoListResponse>(
      `${apiConfig.endpoints.classifieds.getPending}?${params}`
    );
  }

  // ===== GESTIÓN DE CLASIFICADOS =====
  static async create(classified: CreateClasificadoRequest): Promise<ClasificadoOperationResponse> {
    return apiClient.post<ClasificadoOperationResponse>(
      apiConfig.endpoints.classifieds.create, 
      classified
    );
  }

  static async update(id: string, classified: UpdateClasificadoRequest): Promise<ClasificadoOperationResponse> {
    return apiClient.patch<ClasificadoOperationResponse>(
      apiConfig.endpoints.classifieds.update(id), 
      classified
    );
  }

  static async delete(id: string): Promise<ClasificadoOperationResponse> {
    return apiClient.delete<ClasificadoOperationResponse>(
      apiConfig.endpoints.classifieds.delete(id)
    );
  }

  static async changeStatus(id: string, status: ChangeStatusRequest): Promise<ClasificadoOperationResponse> {
    return apiClient.patch<ClasificadoOperationResponse>(
      apiConfig.endpoints.classifieds.changeStatus(id), 
      status
    );
  }

  // ===== FUNCIONES DE ADMIN =====
  static async approve(id: string): Promise<ClasificadoOperationResponse> {
    return apiClient.post<ClasificadoOperationResponse>(
      apiConfig.endpoints.classifieds.approve(id)
    );
  }

  // ===== UTILIDADES =====
  static async search(query: string, page = 0, size = 10): Promise<ClasificadoListResponse> {
    const params = new URLSearchParams({
      q: query,
      page: page.toString(),
      size: size.toString(),
    });
    
    return apiClient.get<ClasificadoListResponse>(
      `${apiConfig.endpoints.classifieds.getAll}?${params}`
    );
  }

  static formatPrice(price: number): string {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      maximumFractionDigits: 0,
    }).format(price);
  }

  static getStatusLabel(status: string): string {
    const statusLabels: Record<string, string> = {
      'ACTIVO': 'Activo',
      'VENDIDO': 'Vendido',
      'PENDIENTE_A_CONFIRMAR': 'Pendiente',
      'DESACTIVADO': 'Desactivado'
    };
    return statusLabels[status] || status;
  }

  static getStatusColor(status: string): string {
    const statusColors: Record<string, string> = {
      'ACTIVO': 'bg-green-100 text-green-800',
      'VENDIDO': 'bg-blue-100 text-blue-800',
      'PENDIENTE_A_CONFIRMAR': 'bg-yellow-100 text-yellow-800',
      'DESACTIVADO': 'bg-gray-100 text-gray-800'
    };
    return statusColors[status] || 'bg-gray-100 text-gray-800';
  }
}

export default ClassifiedsService;
```

**Verificación:** Ejecutar `pnpm typecheck` - debe pasar sin errores.

---

### **FASE 3.2: Crear Servicio de Categorías**
**Archivos a modificar:** `lib/services/categoriesService.ts`

**Objetivo:** Implementar servicios de categorías para administradores

**Instrucciones específicas:**

1. **Crear archivo** `lib/services/categoriesService.ts` con el siguiente contenido:

```typescript
import { 
  Categoria, 
  CategoriaListResponse,
  CreateCategoriaRequest,
  UpdateCategoriaRequest,
  CategoriaOperationResponse
} from '@shared/api';
import { apiClient, apiConfig } from '@/lib/api';

export class CategoriesService {
  // ===== OBTENER CATEGORÍAS =====
  static async getAll(): Promise<CategoriaListResponse> {
    return apiClient.get<CategoriaListResponse>(apiConfig.endpoints.categories.getAll);
  }

  // ===== GESTIÓN DE CATEGORÍAS (SOLO ADMIN) =====
  static async create(category: CreateCategoriaRequest): Promise<CategoriaOperationResponse> {
    return apiClient.post<CategoriaOperationResponse>(
      apiConfig.endpoints.categories.create, 
      category
    );
  }

  static async update(id: string, category: UpdateCategoriaRequest): Promise<CategoriaOperationResponse> {
    return apiClient.patch<CategoriaOperationResponse>(
      apiConfig.endpoints.categories.update(id), 
      category
    );
  }

  static async delete(id: string): Promise<CategoriaOperationResponse> {
    return apiClient.delete<CategoriaOperationResponse>(
      apiConfig.endpoints.categories.delete(id)
    );
  }

  // ===== UTILIDADES =====
  static async getCategoriesForSelect(): Promise<Array<{value: string, label: string}>> {
    try {
      const categories = await this.getAll();
      return categories.map(cat => ({
        value: cat.id,
        label: cat.nombre
      }));
    } catch (error) {
      console.error('Error obteniendo categorías:', error);
      return [];
    }
  }

  static findCategoryById(categories: Categoria[], id: string): Categoria | undefined {
    return categories.find(cat => cat.id === id);
  }

  static getCategoryName(categories: Categoria[], id: string): string {
    const category = this.findCategoryById(categories, id);
    return category?.nombre || 'Categoría no encontrada';
  }
}

export default CategoriesService;
```

**Verificación:** Ejecutar `pnpm typecheck` - debe pasar sin errores.

---

## 🔄 **ETAPA 4: INTEGRACIÓN Y TESTING**

### **FASE 4.1: Actualizar Variables de Entorno**
**Archivos a modificar:** `env.example`, `.env`

**Objetivo:** Configurar variables de entorno para el backend

**Instrucciones específicas:**

1. **Actualizar** `env.example` con:

```bash
# Backend API Configuration
VITE_API_BASE_URL=http://localhost:8080

# Development Configuration
NODE_ENV=development
VITE_SERVER_PORT=3000
VITE_BACKEND_PORT=8080

# Testing Credentials
VITE_ADMIN_EMAIL=admin@classiclick.com
VITE_ADMIN_PASSWORD=admin123
```

2. **Crear archivo** `.env` (copiar de `env.example`):

```bash
# Backend API Configuration
VITE_API_BASE_URL=http://localhost:8080

# Development Configuration
NODE_ENV=development
VITE_SERVER_PORT=3000
VITE_BACKEND_PORT=8080

# Testing Credentials
VITE_ADMIN_EMAIL=admin@classiclick.com
VITE_ADMIN_PASSWORD=admin123
```

**Verificación:** Verificar que el archivo `.env` existe y tiene las variables correctas.

---

### **FASE 4.2: Actualizar Componente de Listado Principal**
**Archivos a modificar:** `pages/Index.tsx`

**Objetivo:** Integrar el servicio de clasificados en la página principal

**Instrucciones específicas:**

1. **Reemplazar** las importaciones en la parte superior de `pages/Index.tsx`:

```typescript
import HeroCarousel from "@/components/HeroCarousel";
import CategoryPills from "@/components/CategoryPills";
import ListingCard from "@/components/ListingCard";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import ClassifiedsService from "@/lib/services/listingsService";
import { Clasificado } from "@shared/api";
```

2. **Reemplazar** el contenido del componente `Index` con:

```typescript
export default function Index() {
  const [selectedCat, setSelectedCat] = useState<string | null>(null);
  const [page, setPage] = useState(0);

  // Obtener clasificados del backend
  const { data: classifiedsData, isLoading, error } = useQuery({
    queryKey: ['classifieds', page],
    queryFn: () => ClassifiedsService.getAll(page, 12),
    staleTime: 5 * 60 * 1000, // 5 minutos
  });

  const classifieds = classifiedsData?.contenido || [];

  // Filtrar por categoría si está seleccionada
  const filtered = useMemo(() => {
    if (!selectedCat) return classifieds;
    return classifieds.filter((item) => item.categoriaId === selectedCat);
  }, [classifieds, selectedCat]);

  if (isLoading) {
    return (
      <main className="space-y-8">
        <section className="container pt-6">
          <HeroCarousel />
        </section>
        <section className="container">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold">Categorías populares</h2>
          </div>
          <CategoryPills onSelect={(c) => setSelectedCat(c)} />
        </section>
        <section className="container pb-10">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-bold">Cargando clasificados...</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-64 bg-gray-200 animate-pulse rounded-lg" />
            ))}
          </div>
        </section>
      </main>
    );
  }

  if (error) {
    return (
      <main className="space-y-8">
        <section className="container pt-6">
          <HeroCarousel />
        </section>
        <section className="container pb-10">
          <div className="text-center py-8">
            <h2 className="text-xl font-bold text-red-600 mb-2">Error al cargar clasificados</h2>
            <p className="text-muted-foreground mb-4">
              No se pudieron cargar los clasificados. Verifica que el backend esté ejecutándose.
            </p>
            <Button onClick={() => window.location.reload()}>
              Reintentar
            </Button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="space-y-8">
      <section className="container pt-6">
        <HeroCarousel />
      </section>

      <section className="container">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">Categorías populares</h2>
          <Button
            variant="ghost"
            onClick={() => setSelectedCat(null)}
            className="hidden md:inline-flex"
          >
            Ver todas
          </Button>
        </div>
        <CategoryPills onSelect={(c) => setSelectedCat(c)} />
      </section>

      <section className="container pb-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">
            Últimos clasificados {selectedCat ? `· ${selectedCat}` : ""}
          </h2>
          <Link to="/publicar">
            <Button>Publicar clasificado</Button>
          </Link>
        </div>
        {filtered.length === 0 ? (
          <p className="text-muted-foreground">
            No hay resultados para esta categoría.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {filtered.map((item) => (
              <ListingCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
```

**Verificación:** Ejecutar `pnpm typecheck` - debe pasar sin errores.

---

### **FASE 4.3: Testing de Integración**
**Archivos a modificar:** Ninguno (solo testing)

**Objetivo:** Verificar que la integración funciona correctamente

**Instrucciones específicas:**

1. **Verificar que el backend esté ejecutándose:**
   - Abrir `http://localhost:8080/swagger-ui.html`
   - Verificar que la API esté disponible

2. **Ejecutar el frontend:**
   ```bash
   pnpm dev
   ```

3. **Verificar en el navegador:**
   - Abrir `http://localhost:3000`
   - Verificar que se cargan los clasificados
   - Verificar que no hay errores en la consola

4. **Testing de autenticación:**
   - Ir a `/login`
   - Usar credenciales: `admin@classiclick.com` / `admin123`
   - Verificar que el login funciona

5. **Verificar TypeScript:**
   ```bash
   pnpm typecheck
   ```

**Criterios de éxito:**
- ✅ Frontend carga sin errores
- ✅ Clasificados se muestran desde el backend
- ✅ Login funciona correctamente
- ✅ TypeScript no tiene errores
- ✅ No hay errores en la consola del navegador

---

## 📋 **RESUMEN DE EJECUCIÓN**

### **Orden de Ejecución:**
1. **ETAPA 1:** Fundación y tipos (Fases 1.1, 1.2)
2. **ETAPA 2:** Servicios de autenticación (Fases 2.1, 2.2)
3. **ETAPA 3:** Servicios de clasificados (Fases 3.1, 3.2)
4. **ETAPA 4:** Integración y testing (Fases 4.1, 4.2, 4.3)

### **Tiempo Estimado:**
- **ETAPA 1:** 30 minutos
- **ETAPA 2:** 45 minutos
- **ETAPA 3:** 30 minutos
- **ETAPA 4:** 15 minutos
- **Total:** ~2 horas

### **Verificaciones por Etapa:**
- Cada fase incluye verificación con `pnpm typecheck`
- Cada etapa tiene criterios de éxito específicos
- Testing final verifica integración completa

### **Archivos Modificados:**
- `shared/api.ts` - Tipos actualizados
- `lib/api.ts` - Cliente HTTP con interceptores
- `lib/services/authService.ts` - Autenticación
- `hooks/useAuth.ts` - Hook de autenticación
- `lib/services/listingsService.ts` - Servicios de clasificados
- `lib/services/categoriesService.ts` - Servicios de categorías
- `env.example` y `.env` - Variables de entorno
- `pages/Index.tsx` - Integración principal

**¡El plan está listo para ejecución! Cada fase es independiente y puede ejecutarse secuencialmente.**


