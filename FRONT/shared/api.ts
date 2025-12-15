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
  descripcion?: string;
  precioDecimal: number;
  moneda: 'ARS';
  imagenUrl?: string;
  estado: 'ACTIVO' | 'VENDIDO' | 'PENDIENTE_A_CONFIRMAR' | 'DESACTIVADO';
  categoriaId: string;
  categoriaNombre: string;
  usuarioId: string;
  usuarioNombre: string;
  createdAt: string;
  updatedAt?: string;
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

// Respuesta real del backend
export interface ClasificadoListResponse {
  clasificados: Clasificado[];
  totalElementos: number;
  totalPaginas: number;
  paginaActual: number;
  tamañoPagina: number;
  primeraPagina: boolean;
  ultimaPagina: boolean;
}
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