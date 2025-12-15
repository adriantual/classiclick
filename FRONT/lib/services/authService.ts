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
    console.log('🔐 Iniciando login con:', credentials.correoOUsuario);
    
    try {
      const response = await apiClient.post<any>(apiConfig.endpoints.auth.login, credentials);
      console.log('✅ Login response completa:', response);
      
      // El backend puede devolver diferentes estructuras
      let userData: User;
      
      if (response.user) {
        // Si la respuesta tiene un campo 'user'
        userData = response.user;
      } else if (response.id) {
        // Si la respuesta es directamente el usuario
        userData = response;
      } else {
        // Si no hay usuario en la respuesta, crear uno temporal
        console.log('⚠️ No se encontró información del usuario en la respuesta');
        userData = {
          id: 'temp-user-id',
          nombre: 'Usuario',
          apellido: 'Temporal',
          correo: credentials.correoOUsuario,
          telefono: '',
          nombreUsuario: credentials.correoOUsuario,
          rol: 'VENDEDOR' as const,
          createdAt: new Date().toISOString()
        };
      }
      
      // Guardar el usuario y el token
      AuthService.storeUser(userData);
      if (response.accessToken) {
        AuthService.setAccessToken(response.accessToken);
      }
      
      console.log('💾 Usuario guardado en localStorage:', userData);
      return userData;
      
    } catch (error) {
      console.error('❌ Error en login:', error);
      throw error;
    }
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
    console.log('👤 Obteniendo perfil del usuario...');
    try {
      const response = await apiClient.get<User>(apiConfig.endpoints.users.getProfile);
      console.log('✅ Perfil obtenido:', response);
      return response;
    } catch (error) {
      console.error('❌ Error obteniendo perfil:', error);
      throw error;
    }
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
