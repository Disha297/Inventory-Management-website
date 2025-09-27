# EduInventory Pro

## Overview

EduInventory Pro is an AI-powered inventory management system designed specifically for educational organizations. The application helps schools, training centers, and educational institutions track supplies, monitor stock levels, generate reports, and receive AI-driven insights for inventory optimization. Built as a full-stack web application with real-time analytics and automated notifications.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Library**: Radix UI components with shadcn/ui design system for consistent, accessible interface
- **Styling**: Tailwind CSS with custom design tokens and CSS variables for theming
- **Form Handling**: React Hook Form with Zod validation for robust form management
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework for REST API endpoints
- **Language**: TypeScript for full-stack type safety
- **Authentication**: Replit Auth integration with OpenID Connect for secure user management
- **Session Management**: Express sessions with PostgreSQL storage for persistent login state
- **API Design**: RESTful endpoints with consistent error handling and logging middleware

### Database Architecture
- **Database**: PostgreSQL with Neon serverless hosting for scalable data storage
- **ORM**: Drizzle ORM for type-safe database operations and schema management
- **Schema Design**: Relational model with tables for users, inventory items, categories, transactions, reports, notifications, and AI predictions
- **Migrations**: Drizzle Kit for database schema versioning and deployments

### AI Integration
- **Provider**: OpenAI GPT-5 for inventory analysis and predictive insights
- **Features**: Automated stock predictions, usage pattern analysis, and reorder recommendations
- **Implementation**: Server-side API calls with structured JSON responses for consistent data handling

### Authentication & Authorization
- **System**: Replit Auth with OpenID Connect protocol for secure authentication
- **Session Storage**: PostgreSQL-backed sessions with configurable TTL
- **User Roles**: Role-based access control with owner and staff permission levels
- **Security**: HTTP-only cookies with secure flags for production deployment

### Development Tools
- **Monorepo Structure**: Shared TypeScript types between client and server for consistency
- **Code Quality**: ESLint and TypeScript compiler for code quality and type checking
- **Development**: Hot module replacement with Vite for fast development cycles
- **Build Process**: Separate client and server builds with esbuild for optimized production bundles

## External Dependencies

### Core Infrastructure
- **Database**: Neon PostgreSQL serverless database for scalable data storage
- **Authentication**: Replit Auth service for user management and OAuth integration
- **AI Services**: OpenAI API for inventory analysis and predictive insights

### Email Services
- **Provider**: SendGrid for transactional emails and notifications
- **Usage**: Automated alerts for low stock, daily reports, and system notifications

### Development & Deployment
- **Hosting**: Replit platform with integrated deployment and environment management
- **Package Management**: npm with lock file for consistent dependency versions
- **Environment**: Environment variables for API keys, database connections, and configuration

### UI & Design System
- **Icons**: Lucide React for consistent iconography
- **Fonts**: Google Fonts (Inter, DM Sans, Fira Code, Geist Mono) for typography
- **Component Library**: Radix UI primitives for accessible, unstyled components
- **Design Tokens**: CSS custom properties for consistent theming and dark mode support

### Build & Development Tools
- **Build Tool**: Vite with React plugin for fast builds and HMR
- **TypeScript**: Full-stack type safety with shared schema definitions
- **CSS Processing**: PostCSS with Tailwind CSS and Autoprefixer for cross-browser compatibility
- **Development Plugins**: Replit-specific plugins for error handling and cartographer integration