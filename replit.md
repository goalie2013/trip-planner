# Overview

TripBudget is a full-stack travel planning and budget management application built with React, TypeScript, Express, and PostgreSQL. The application allows users to create trip plans, track expenses, search for flights and accommodations, and manage travel itineraries with real-time budget tracking across different expense categories.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The frontend is built with React 18 and TypeScript using Vite as the build tool. The application follows a component-based architecture with:

- **Routing**: Uses Wouter for lightweight client-side routing with routes for home page and individual trip details
- **State Management**: TanStack Query (React Query) for server state management with custom query client configuration
- **UI Framework**: Shadcn/ui components built on Radix UI primitives with Tailwind CSS for styling
- **Form Handling**: React Hook Form with Zod validation for type-safe form management

## Backend Architecture
The backend is an Express.js server with TypeScript that provides a RESTful API:

- **Server Framework**: Express.js with middleware for JSON parsing, CORS, and request logging
- **Storage Layer**: Abstracted storage interface supporting both in-memory storage (for development) and database storage
- **API Design**: RESTful endpoints for trips, expenses, flights, accommodations, activities, and transportation
- **Validation**: Zod schemas for request/response validation shared between frontend and backend

## Database Design
The application uses PostgreSQL with Drizzle ORM for type-safe database interactions:

- **Schema Definition**: Centralized schema definitions using Drizzle with automatic TypeScript type generation
- **Migrations**: Drizzle Kit for database migrations and schema management
- **Tables**: Core entities include trips, expenses, flights, accommodations, activities, and transportation with proper foreign key relationships

## Component Structure
The frontend follows a modular component architecture:

- **Page Components**: Home page for trip listing and trip detail page for comprehensive trip management
- **Feature Components**: Specialized components for flight search, accommodation search, budget tracking, expense forms, attractions, and transportation options
- **UI Components**: Reusable UI components from Shadcn/ui for consistent design language
- **Shared Types**: TypeScript types shared between frontend and backend for type safety

## Development Workflow
The application supports both development and production environments:

- **Development**: Vite dev server with HMR and Express API server running concurrently
- **Build Process**: Vite builds the frontend to static assets, esbuild bundles the backend
- **Hot Reload**: Vite middleware integration for seamless development experience

# External Dependencies

## Database
- **Neon Database**: PostgreSQL database service using `@neondatabase/serverless` for connection
- **Drizzle ORM**: Type-safe ORM with `drizzle-orm` and `drizzle-kit` for migrations

## UI and Styling
- **Radix UI**: Comprehensive set of unstyled, accessible components (`@radix-ui/react-*` packages)
- **Tailwind CSS**: Utility-first CSS framework with custom design tokens
- **Lucide React**: Icon library for consistent iconography
- **Class Variance Authority**: Type-safe utility for component variants

## State Management and Data Fetching
- **TanStack Query**: Server state management with caching, background updates, and optimistic updates
- **React Hook Form**: Form library with validation support
- **Zod**: Runtime type validation for forms and API requests

## Development Tools
- **TypeScript**: Static type checking across the entire stack
- **Vite**: Build tool and dev server with React plugin
- **ESBuild**: Fast JavaScript bundler for production builds
- **Replit Plugins**: Development banner and cartographer for Replit environment integration