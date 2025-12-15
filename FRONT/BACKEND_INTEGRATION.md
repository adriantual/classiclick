# Frontend Backend Integration

Este proyecto frontend está preparado para integrarse con un backend de Spring Boot.

## Configuración del Backend Spring Boot

### Tecnologías requeridas:
- Java 17+
- Spring Boot 3.0+
- Spring Security
- Spring Data JPA
- PostgreSQL / MySQL
- JWT para autenticación

### Estructura de API esperada:

#### Base Configuration:
- Puerto: `8080`
- Prefix: `/api`
- CORS habilitado para `http://localhost:3000`

#### Endpoints requeridos:

1. **Authentication** (`/api/auth`):
   - `POST /login` - Login de usuario
   - `POST /register` - Registro de usuario
   - `POST /logout` - Logout
   - `GET /profile` - Perfil del usuario

2. **Listings** (`/api/listings`):
   - `GET /` - Listar anuncios con paginación
   - `GET /{id}` - Obtener anuncio por ID
   - `POST /` - Crear anuncio
   - `PUT /{id}` - Actualizar anuncio
   - `DELETE /{id}` - Eliminar anuncio
   - `GET /search` - Buscar anuncios

3. **Categorías** (`/api/categories`):
   - `GET /` - Listar categorías
   - `POST /` - Crear categoría
   - `PUT /{id}` - Actualizar categoría
   - `DELETE /{id}` - Eliminar categoría

## Configuración del Frontend

### Variables de entorno:
```bash
# .env
VITE_API_BASE_URL=http://localhost:8080/api
```

### Estructura de carpetas creada:
```
lib/
├── api.ts                    # Configuración API
├── services/
│   ├── authService.ts         # Servicio de autenticación
│   └── listingsService.ts     # Servicio de listings
└── utils.ts                   # Utilidades
```

### Servicios disponibles:

#### AuthService:
- `login()` - Autenticación
- `register()` - Registro
- `logout()` - Logout
- `getProfile()` - Obtener perfil
- `isAuthenticated()` - Check auth
- `hasRole()` - Verificar roles

#### ListingsService:
- `getAll()` - Listar anuncios
- `getById()` - Obtener anuncio
- `create()` - Crear anuncio
- `update()` - Actualizar anuncio
- `delete()` - Eliminar anuncio
- `search()` - Buscar anuncios
- `approve()` - Aprobar anuncio (admin)

## Estructura de datos esperada por Spring Boot:

### Listing Entity:
```java
public class Listing {
    @Id
    private String id;
    
    @NotBlank
    private String titulo;
    
    @NotBlank
    private String descripcion;
    
    @NotNull
    private BigDecimal precio;
    
    private String ubicacion;
    
    @ElementCollection
    private List<String> imagenes;
    
    @Enumerated(EnumType.STRING)
    private EstadoListing estado;
    
    @ManyToOne
    private Usuario usuario;
    
    @ManyToOne
    private Categoria categoria;
    
    private LocalDateTime fecha;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    enum EstadoListing {
        PENDIENTE, ACTIVO, INACTIVO
    }
}
```

### User/Usuario Entity (Requisito Spring Security):
- Debe implementar UserDetails
- Campos: firstName, lastName, email, password
- Roles: USER, ADMIN, MODERATOR

## CORS Configuration
  
Spring Boot debe configurar CORS para permitir peticiones desde el frontend:

```java
@Configuration
public class CorsConfiguration {
    
    @Bean
    public CorsFilter corsFilter() {
        CorsConfigurationSource source = (request) -> {
            CorsConfiguration config = new CorsConfiguration();
            config.addAllowedOriginPattern("http://localhost:3000");
            config.addAllowedMethod("*");
            config.addAllowedHeader("*");
            config.setAllowCredentials(true);
            return config;
        };
        return new CorsFilter(source);
    }
}
```

## Configuración de desarrollo:

### Terminal 1 (Frontend):
```bash
npm run dev
# Solo desarrollo frontend en puerto 3000
```

### Terminal 2 (Backend):
```bash
./mvnw spring-boot:run
# Spring Boot en puerto 8080
```

## Testing de integración:

1. Levantar backend Spring Boot en puerto 8080
2. Ejecutar frontend con `npm run dev`
3. Abrir `http://localhost:3000`
4. Interacciones vendrán de servicios preparados en `lib/services/`


