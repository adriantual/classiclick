# ClassiClick Frontend

Frontend de la aplicación ClassiClick desarrollado en React con Vite, preparado para integrarse con un backend Spring Boot.

## 🛠 Tecnologías

- **React 18** con TypeScript
- **Vite 7** para desarrollo rápido
- **TailwindCSS** para estilos
- **Radix UI** componentes headless
- **React Router v6** para navegación SPA
- **TanStack Query** para estado del servidor

## 🚀 Desarrollo

### Instalar dependencias:
```bash
pnpm install
```

### Ejecutar en desarrollo:
```bash
pnpm dev
```

### Build para producción:
```bash
pnpm build
```

### Preview del build:
```bash
pnpm preview
```

## 🔗 Backend Integration

Este frontend está preparado para trabajar con un backend Spring Boot en el puerto 8080.

### Variables de entorno:
Crear archivo `.env`:
```bash
VITE_API_BASE_URL=http://localhost:8080/api
```

### Estructura de servicios:
- `lib/api.ts` - Configuración de API base
- `lib/services/authService.ts` - Servicios de autenticación
- `lib/services/listingsService.ts` - Servicios de listings
- `shared/api.ts` - Tipos compartidos con backend

### Documentación:
- **[📋 API Documentation](./docs/api-documentation.md)** - Documentación completa del backend
- **[🔍 Backend Analysis](./docs/backend-analysis.md)** - Análisis técnico y próximos pasos
- **[🚀 Execution Plan](./docs/execution-plan.md)** - Plan detallado de implementación
- **[⚙️ Backend Integration](./BACKEND_INTEGRATION.md)** - Guía de integración

## 📁 Estructura del proyecto

```
├── components/           # Componentes React
│   ├── ui/              # Componentes base de UI (Radix)
│   └── layout/          # Layout components (Header, Footer)
├── pages/               # Páginas/rutas de la aplicación
├── lib/                 # Lógica y utilidades
│   ├── services/        # Servicios de API
│   └── utiles.ts        # Utilidades generales
├── shared/              # Tipos compartidos con backend
├── pages/               # Páginas de la aplicación
└── public/              # Assets estáticos
```

## 🎯 Funcionalidades principales

- **Autenticación**: Login, registro, logout
- **Listings**: CRUD completo de anuncios clasificados
- **Categorías**: Gestión de categorías de anuncios
- **Búsqueda**: Filtrado y búsqueda de anuncios
- **Responsive**: Diseño mobile-first con TailwindCSS
- **Tema**: Dark/Light mode support

## 🔧 Configuración

### TypeScript:
- Path mapping `@/` apunta a la raíz
- Path mapping `@shared/` apunta a `./shared`

### Vite:
- Puerto de desarrollo: 3000
- Build optimizado para producción
- Hot reload habilitado

### TailwindCSS:
- Configuración en `tailwind.config.ts`
- CSS variables para theming
- Componentes atomic

## 📱 Páginas disponibles

- `/` - Home page con listado de anuncios
- `/login` - Página de login
- `/signup` - Página de registro
- `/publicar` - Publicar nuevo anuncio
- `/perfil` - Perfil del usuario
- `/admin` - Panel administrativo
- `/logout` - Logout redirect

## ⚙️ Desarrollo con Backend

1. Asegurate de que el backend Spring Boot esté ejecutándose en `http://localhost:8080`
2. Ejecuta `pnpm dev` para el frontend
3. El frontend utilizará automáticamente la API del backend configurada
4. Los servicios en `lib/services/` están configurados para Spring Boot REST API

## 🤝 Contribuir

El proyecto está separado completamente del backend. Para cambios en la API, revisar los servicios en `lib/services/` y la configuración de endpoints en `lib/api.ts`.
