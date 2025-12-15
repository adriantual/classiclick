# API Documentation - ClassiClick v2
## Para Desarrolladores Frontend

### Información General
- **Base URL:** `http://localhost:8080`
- **Protocolo:** HTTP/HTTPS
- **Formato:** JSON
- **Autenticación:** JWT (Bearer Token + HttpOnly Cookies)
- **CORS:** Habilitado para `localhost:3000` y `localhost:5173`

---

## 🔐 Autenticación

### Configuración JWT
- **Access Token:** 15 minutos de duración
- **Refresh Token:** 7 días de duración (HttpOnly Cookie)
- **Header:** `Authorization: Bearer <access_token>`
- **Cookies:** Se manejan automáticamente para refresh tokens

### Endpoints de Autenticación

#### POST `/api/auth/register`
Registra un nuevo usuario con rol VENDEDOR por defecto.

**Request:**
```typescript
interface RegisterRequest {
  nombre: string;           // 2-50 caracteres
  apellido: string;         // 2-50 caracteres
  correo: string;           // Email válido, único
  contraseña: string;       // 6-100 caracteres
  telefono: string;         // 10-20 caracteres
  nombreUsuario: string;    // 3-30 caracteres, único
}
```

**Response (201):**
```typescript
interface UserResponse {
  id: string;
  nombre: string;
  apellido: string;
  correo: string;
  telefono: string;
  nombreUsuario: string;
  rol: 'VENDEDOR' | 'ADMIN';
  createdAt: string;        // ISO 8601
}
```

**Ejemplo:**
```javascript
const response = await fetch('/api/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    nombre: 'Juan',
    apellido: 'Pérez',
    correo: 'juan@email.com',
    contraseña: 'password123',
    telefono: '+54 911 123-4567',
    nombreUsuario: 'jperez'
  })
});
```

#### POST `/api/auth/login`
Autentica un usuario existente. Acepta email o nombre de usuario.

**Request:**
```typescript
interface LoginRequest {
  correoOUsuario: string;   // Email o nombre de usuario
  contraseña: string;
}
```

**Response (200):**
```typescript
interface UserResponse {
  id: string;
  nombre: string;
  apellido: string;
  correo: string;
  telefono: string;
  nombreUsuario: string;
  rol: 'VENDEDOR' | 'ADMIN';
  createdAt: string;
}
```

**Nota:** El response incluye cookies HttpOnly con refresh tokens.

#### POST `/api/auth/refresh`
Renueva los tokens de acceso usando el refresh token.

**Response (200):**
```typescript
interface TokensResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;        // Segundos
}
```

#### POST `/api/auth/logout`
Cierra la sesión del usuario.

**Response (204):** Sin contenido

---

## 👤 Gestión de Usuario

### GET `/api/users/me`
Obtiene el perfil del usuario autenticado.

**Headers:** `Authorization: Bearer <token>`

**Response (200):**
```typescript
interface UserProfileResponse {
  id: string;
  nombre: string;
  apellido: string;
  correo: string;
  telefono: string;
  nombreUsuario: string;
  rol: 'VENDEDOR' | 'ADMIN';
  createdAt: string;
  updatedAt: string;
}
```

### PATCH `/api/users/me`
Actualiza el perfil del usuario autenticado.

**Headers:** `Authorization: Bearer <token>`

**Request:**
```typescript
interface UpdateUserRequest {
  nombre?: string;          // 2-50 caracteres
  apellido?: string;        // 2-50 caracteres
  telefono?: string;        // 10-20 caracteres
  nombreUsuario?: string;   // 3-30 caracteres, único
}
```

**Response (200):**
```typescript
interface UpdateResponse {
  mensaje: string;
  exito: boolean;
  usuario?: UserProfileResponse;
}
```

### PATCH `/api/users/me/password`
Cambia la contraseña del usuario autenticado.

**Headers:** `Authorization: Bearer <token>`

**Request:**
```typescript
interface ChangePasswordRequest {
  contraseñaActual: string;
  nuevaContraseña: string;  // 6-100 caracteres
}
```

---

## 📋 Clasificados

### GET `/api/classifieds`
Obtiene clasificados públicos (solo ACTIVOS). **No requiere autenticación.**

**Query Parameters:**
- `page` (number, default: 0): Número de página
- `size` (number, default: 10): Tamaño de página

**Response (200):**
```typescript
interface ClasificadoListResponse {
  contenido: ClasificadoResponse[];
  totalElementos: number;
  paginaActual: number;
  totalPaginas: number;
  esPrimera: boolean;
  esUltima: boolean;
}

interface ClasificadoResponse {
  id: string;
  nombre: string;
  descripcion: string;
  precioDecimal: number;    // Decimal con 2 lugares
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
  createdAt: string;        // ISO 8601
  updatedAt: string;
  deletedAt?: string;
}
```

### GET `/api/classifieds/{id}`
Obtiene un clasificado específico por ID.

**Reglas de visibilidad:**
- **Público:** Solo si está ACTIVO
- **Propietario:** Cualquier estado
- **Admin:** Cualquier estado

**Response (200):** `ClasificadoResponse`

### GET `/api/classifieds/my`
Obtiene los clasificados del usuario autenticado.

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:** `page`, `size`

**Response (200):** `ClasificadoListResponse`

### POST `/api/classifieds`
Crea un nuevo clasificado.

**Headers:** `Authorization: Bearer <token>`

**Request:**
```typescript
interface CreateClasificadoRequest {
  nombre: string;           // 2-100 caracteres
  descripcion: string;      // 10-1000 caracteres
  precioDecimal: number;    // >= 0
  categoriaId: string;      // UUID de categoría existente
  imagenUrl?: string;       // URL opcional
}
```

**Response (201):**
```typescript
interface ClasificadoOperationResponse {
  mensaje: string;
  exito: boolean;
  clasificado?: ClasificadoResponse;
}
```

**Nota:** 
- **VENDEDOR:** Estado inicial = `PENDIENTE_A_CONFIRMAR`
- **ADMIN:** Estado inicial = `ACTIVO`

### PATCH `/api/classifieds/{id}`
Actualiza un clasificado existente. Solo el propietario puede editar.

**Headers:** `Authorization: Bearer <token>`

**Request:**
```typescript
interface UpdateClasificadoRequest {
  nombre?: string;          // 2-100 caracteres
  descripcion?: string;     // 10-1000 caracteres
  precioDecimal?: number;   // >= 0
  categoriaId?: string;     // UUID de categoría
  imagenUrl?: string;
}
```

### PATCH `/api/classifieds/{id}/status`
Cambia el estado de un clasificado. Solo el propietario puede cambiar estado.

**Headers:** `Authorization: Bearer <token>`

**Request:**
```typescript
interface ChangeStatusRequest {
  estado: 'VENDIDO' | 'DESACTIVADO';
}
```

**Estados válidos:**
- `VENDIDO`: Marca como vendido (no visible al público)
- `DESACTIVADO`: Desactiva temporalmente (no visible al público)

### DELETE `/api/classifieds/{id}`
Elimina un clasificado (soft delete). Solo el propietario puede eliminar.

**Headers:** `Authorization: Bearer <token>`

**Response (200):** `ClasificadoOperationResponse`

---

## 🏷️ Categorías

### GET `/api/categories`
Obtiene todas las categorías. **Solo ADMIN.**

**Headers:** `Authorization: Bearer <admin_token>`

**Response (200):**
```typescript
interface CategoriaResponse {
  id: string;
  nombre: string;
  createdAt: string;
  updatedAt: string;
  cantidadClasificados: number;
}

type CategoriaListResponse = CategoriaResponse[];
```

### POST `/api/categories`
Crea una nueva categoría. **Solo ADMIN.**

**Headers:** `Authorization: Bearer <admin_token>`

**Request:**
```typescript
interface CreateCategoriaRequest {
  nombre: string;           // 2-50 caracteres, único
}
```

**Response (201):**
```typescript
interface CategoriaOperationResponse {
  mensaje: string;
  exito: boolean;
  categoria?: CategoriaResponse;
}
```

### PATCH `/api/categories/{id}`
Actualiza una categoría existente. **Solo ADMIN.**

**Headers:** `Authorization: Bearer <admin_token>`

**Request:**
```typescript
interface UpdateCategoriaRequest {
  nombre: string;           // 2-50 caracteres, único
}
```

### DELETE `/api/categories/{id}`
Elimina una categoría. **Solo ADMIN.** Bloquea si tiene clasificados asociados.

**Headers:** `Authorization: Bearer <admin_token>`

---

## 👨‍💼 Funcionalidades de Administrador

### GET `/api/classifieds/pending`
Obtiene clasificados pendientes de aprobación. **Solo ADMIN.**

**Headers:** `Authorization: Bearer <admin_token>`

**Query Parameters:** `page`, `size`

**Response (200):** `ClasificadoListResponse`

### POST `/api/classifieds/{id}/approve`
Aprueba un clasificado pendiente. **Solo ADMIN.**

**Headers:** `Authorization: Bearer <admin_token>`

**Response (200):** `ClasificadoOperationResponse`

**Efecto:** Cambia estado de `PENDIENTE_A_CONFIRMAR` a `ACTIVO`

---

## 🚨 Manejo de Errores

### Códigos HTTP y Respuestas

#### 400 Bad Request
```typescript
interface ValidationError {
  error: string;
  detalles: Array<{
    campo: string;
    message: string;
  }>;
}
```

#### 401 Unauthorized
```typescript
interface AuthError {
  exito: false;
  mensaje: string;
}
```

#### 403 Forbidden
```typescript
interface ForbiddenError {
  mensaje: string;
  exito: false;
}
```

#### 404 Not Found
Sin body específico, solo código HTTP.

#### 409 Conflict
```typescript
interface ConflictError {
  mensaje: string;
  exito: false;
}
```

### Ejemplos de Errores Comunes

**Validación de datos:**
```json
{
  "error": "Validation failed",
  "detalles": [
    {
      "campo": "nombre",
      "message": "El nombre es obligatorio"
    },
    {
      "campo": "precioDecimal",
      "message": "El precio debe ser mayor o igual a 0"
    }
  ]
}
```

**Usuario duplicado:**
```json
{
  "mensaje": "El correo ya está registrado",
  "exito": false
}
```

**Permisos insuficientes:**
```json
{
  "mensaje": "No tiene permisos para modificar este clasificado",
  "exito": false
}
```

---

## 🔧 Configuración Frontend

### Interceptor de Autenticación (Axios)

```typescript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080',
  withCredentials: true, // Para cookies HttpOnly
});

// Interceptor para agregar token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor para manejar refresh token
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      try {
        const response = await api.post('/api/auth/refresh');
        const { accessToken } = response.data;
        localStorage.setItem('accessToken', accessToken);
        
        // Reintentar request original
        return api.request(error.config);
      } catch (refreshError) {
        // Redirigir a login
        localStorage.removeItem('accessToken');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);
```

### Hook de Autenticación (React)

```typescript
import { useState, useEffect } from 'react';

interface User {
  id: string;
  nombre: string;
  apellido: string;
  correo: string;
  rol: 'VENDEDOR' | 'ADMIN';
}

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await api.get('/api/users/me');
        setUser(response.data);
      } catch (error) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (correoOUsuario: string, contraseña: string) => {
    const response = await api.post('/api/auth/login', {
      correoOUsuario,
      contraseña
    });
    
    const { id, ...userData } = response.data;
    localStorage.setItem('accessToken', id); // Ajustar según estructura real
    setUser(userData);
    
    return response.data;
  };

  const logout = async () => {
    await api.post('/api/auth/logout');
    localStorage.removeItem('accessToken');
    setUser(null);
  };

  return { user, loading, login, logout };
};
```

### Tipos TypeScript Completos

```typescript
// types/api.ts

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
  categoria: Categoria;
  usuarioId: string;
  usuario: Pick<User, 'id' | 'nombre' | 'apellido' | 'nombreUsuario'>;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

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

// Request types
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

// Response types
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
```

---

## 📝 Notas Importantes

### Estados de Clasificados
- **`ACTIVO`**: Visible al público, aparece en listados
- **`VENDIDO`**: Vendido, no visible al público
- **`PENDIENTE_A_CONFIRMAR`**: Esperando aprobación de admin, no visible al público
- **`DESACTIVADO`**: Desactivado por el propietario, no visible al público

### Permisos por Rol
- **Visitante**: Solo puede ver clasificados ACTIVOS
- **Vendedor**: Puede crear, editar, eliminar sus propios clasificados
- **Admin**: Puede aprobar clasificados pendientes y gestionar categorías

### CORS
El backend está configurado para aceptar requests desde:
- `http://localhost:3000` (React por defecto)
- `http://localhost:5173` (Vite por defecto)

### Cookies HttpOnly
Los refresh tokens se manejan automáticamente via cookies HttpOnly. Asegúrate de incluir `withCredentials: true` en las configuraciones de axios/fetch.

### Swagger UI
Documentación interactiva disponible en: `http://localhost:8080/swagger-ui.html`

---

## 🚀 Datos de Prueba

### Usuario Administrador
- **Email:** `admin@classiclick.com`
- **Password:** `admin123`
- **Rol:** `ADMIN`

### Categorías Predefinidas
- Electrodomésticos
- Vehículos
- Hogar y Jardín
- Electrónicos
- Ropa y Accesorios
- Deportes y Fitness
- Libros y Música
- Mascotas
- Servicios
- Otros

### Clasificados de Ejemplo
El sistema incluye clasificados de ejemplo en estado ACTIVO para testing.


