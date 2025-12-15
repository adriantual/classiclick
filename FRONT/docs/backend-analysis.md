# Análisis Técnico - Backend Spring Boot ClassiClick

## 📋 Resumen Ejecutivo

El backend Spring Boot está bien estructurado y sigue buenas prácticas de desarrollo. Como desarrollador senior de React, he identificado los siguientes puntos clave para la integración frontend:

## 🎯 Puntos Clave para Frontend

### 1. **Autenticación JWT Híbrida**
- **Access Token**: 15 minutos (almacenar en localStorage)
- **Refresh Token**: 7 días (HttpOnly cookies - automático)
- **Implementación**: Necesitamos interceptor de Axios para manejo automático

### 2. **Estructura de API RESTful**
- Base URL: `http://localhost:8080`
- Prefix: `/api`
- Paginación estándar con Spring Data
- Respuestas consistentes con `mensaje` y `exito`

### 3. **Estados de Clasificados**
```
ACTIVO → Visible al público
PENDIENTE_A_CONFIRMAR → Solo propietario/admin
VENDIDO → No visible
DESACTIVADO → No visible
```

### 4. **Roles y Permisos**
- **VENDEDOR**: CRUD de sus clasificados
- **ADMIN**: Aprobación + gestión de categorías
- **Visitante**: Solo lectura de clasificados ACTIVOS

## 🔧 Cambios Necesarios en Frontend

### 1. **Actualizar Tipos TypeScript**
Los tipos actuales en `shared/api.ts` necesitan actualización para coincidir con la API real:

**Cambios principales:**
- `titulo` → `nombre`
- `precio` → `precioDecimal`
- `estado` → Estados específicos del backend
- `categoria` → `categoriaId` + objeto `categoria`
- `usuarioId` → `usuarioId` + objeto `usuario`

### 2. **Servicios de API**
Los servicios en `lib/services/` necesitan actualización:

**AuthService:**
- Login con `correoOUsuario` (email o username)
- Manejo de HttpOnly cookies
- Refresh token automático

**ListingsService:**
- Endpoint: `/api/classifieds` (no `/api/listings`)
- Paginación con Spring Data format
- Estados específicos del backend

### 3. **Configuración de Cliente HTTP**
- `withCredentials: true` para cookies
- Interceptor para refresh token automático
- Manejo de errores específicos del backend

## 🚨 Consideraciones Técnicas

### 1. **CORS Configuration**
Backend acepta:
- `localhost:3000` (React default)
- `localhost:5173` (Vite default)

### 2. **Manejo de Errores**
Estructura específica de errores:
```typescript
interface ValidationError {
  error: string;
  detalles: Array<{
    campo: string;
    message: string;
  }>;
}
```

### 3. **Paginación**
Formato Spring Data:
```typescript
interface PaginatedResponse<T> {
  contenido: T[];
  totalElementos: number;
  paginaActual: number;
  totalPaginas: number;
  esPrimera: boolean;
  esUltima: boolean;
}
```

## 📊 Mapeo de Funcionalidades

| Frontend Actual | Backend API | Estado |
|----------------|-------------|---------|
| `/login` | `POST /api/auth/login` | ✅ Compatible |
| `/signup` | `POST /api/auth/register` | ✅ Compatible |
| `/publicar` | `POST /api/classifieds` | ⚠️ Requiere ajustes |
| `/perfil` | `GET /api/users/me` | ✅ Compatible |
| `/admin` | `GET /api/classifieds/pending` | ✅ Compatible |
| Listado principal | `GET /api/classifieds` | ⚠️ Requiere ajustes |

## 🎯 Próximos Pasos

### 1. **Inmediatos (Alta Prioridad)**
- [ ] Actualizar tipos TypeScript en `shared/api.ts`
- [ ] Modificar `AuthService` para nueva estructura
- [ ] Actualizar `ListingsService` con endpoints correctos
- [ ] Configurar interceptor de Axios

### 2. **Mediano Plazo**
- [ ] Implementar manejo de estados de clasificados
- [ ] Agregar funcionalidad de aprobación (admin)
- [ ] Implementar gestión de categorías
- [ ] Testing de integración completo

### 3. **Consideraciones UX**
- [ ] Loading states para operaciones async
- [ ] Error handling específico por tipo
- [ ] Feedback visual para estados de clasificados
- [ ] Paginación en listados

## 🔍 Observaciones del Backend

### ✅ **Fortalezas**
- API RESTful bien diseñada
- Autenticación JWT segura
- Paginación estándar
- Manejo de errores consistente
- CORS configurado correctamente
- Swagger UI disponible

### ⚠️ **Consideraciones**
- Estados de clasificados específicos
- Campos en español (consistencia)
- Validaciones estrictas
- Soft delete implementado

## 📝 Notas de Desarrollo

### Testing
- Usuario admin: `admin@classiclick.com` / `admin123`
- Swagger UI: `http://localhost:8080/swagger-ui.html`
- Categorías predefinidas disponibles

### Performance
- Paginación por defecto: 10 elementos
- Refresh token automático
- Caching recomendado para categorías

---

**Documento creado por:** Desarrollador Senior React  
**Fecha:** $(date)  
**Versión:** 1.0  
**Estado:** Listo para implementación


