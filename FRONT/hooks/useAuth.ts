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


