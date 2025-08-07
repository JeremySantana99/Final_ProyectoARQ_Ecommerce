# StyleHub E-Commerce Platform

## 🚀 Descripción
StyleHub es una plataforma de e-commerce de moda construida con arquitectura monolítica modular, implementando patrones de diseño enterprise y tecnologías cloud-native.

## 🏗️ Arquitectura
- **Patrón**: Monolítico Modular
- **Frontend**: React + TypeScript + Tailwind CSS
- **Backend**: Supabase (PostgreSQL + Auth + Edge Functions)
- **Pagos**: Stripe + PayPal
- **Despliegue**: Vercel (Frontend) + Supabase (Backend)

## 📦 Patrones de Diseño Implementados
- **Repository Pattern**: Gestión de datos
- **Factory Method**: Creación de productos
- **Singleton**: Configuración de servicios
- **Strategy Pattern**: Procesamiento de pagos

## 🛠️ Instalación y Configuración

### 1. Clonar el repositorio
```bash
git clone <repository-url>
cd stylehub
npm install
```

### 2. Configurar variables de entorno
```bash
cp .env.example .env
```

### 3. Configurar Supabase
1. Crear proyecto en [Supabase](https://supabase.com)
2. Obtener URL y anon key del proyecto
3. Actualizar `.env` con las credenciales

### 4. Configurar Stripe
1. Crear cuenta en [Stripe](https://stripe.com)
2. Obtener publishable y secret keys (modo test)
3. Actualizar `.env` con las credenciales

### 5. Ejecutar migraciones
Las tablas se crearán automáticamente al iniciar la aplicación.

### 6. Iniciar desarrollo
```bash
npm run dev
```

## 📊 Funcionalidades

### Usuario Final
- Catálogo de productos con filtros avanzados
- Carrito de compras persistente
- Checkout con Stripe y PayPal
- Perfil de usuario y historial de órdenes
- Búsqueda inteligente

### Administrador
- Dashboard de ventas y analytics
- Gestión completa de productos
- Gestión de órdenes
- Reportes de ventas

## 🏛️ Estructura del Proyecto
```
src/
├── components/          # Componentes reutilizables
├── pages/              # Páginas principales
├── hooks/              # Custom hooks
├── services/           # Servicios y APIs
├── store/              # Estado global
├── types/              # Definiciones TypeScript
├── utils/              # Utilidades
└── lib/                # Configuraciones
```

## 🚀 Despliegue

### Frontend (Vercel)
```bash
npm run build
vercel --prod
```

### Backend (Supabase)
Automático al hacer push a main branch.

## 📋 Quality Gates
- **Coverage**: >70%
- **SonarQube**: Quality Gate Passed
- **No vulnerabilidades críticas**
- **TypeScript strict mode**

## 🔒 Seguridad
- Autenticación JWT con Supabase
- Row Level Security (RLS)
- Validación de datos con Zod
- Rate limiting en APIs

## 🧪 Testing
```bash
npm run test
npm run test:coverage
```

## 📈 Modelo de Negocio
- Comisión por venta: 3-5%
- Suscripción premium para vendedores
- Publicidad destacada de productos
- Analytics avanzados

## 🤝 Contribución
1. Fork del proyecto
2. Crear feature branch
3. Commit con mensaje descriptivo
4. Push a la branch
5. Crear Pull Request

## 📄 Licencia
MIT License