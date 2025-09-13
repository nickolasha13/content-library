# Content Library - Quiz Management System

## Code Assignment for Awareways

A Symfony 6.4 application with React frontend for managing quizzes, questions, and categories.

## Prerequisites

- PHP 8.1 or higher
- Composer
- Node.js (for frontend assets)
- Docker and Docker Compose
- PostgreSQL (via Docker)

## Local Development Setup

### 1. Clone and Install Dependencies

```bash
# Install PHP dependencies
composer install

# Install Node.js dependencies
npm install
```

### 2. Environment Configuration

Create a `.env.local` file in the project root:

```bash
# Database Configuration
DATABASE_URL="postgresql://app:!ChangeMe!@127.0.0.1:5432/app?serverVersion=16&charset=utf8"

# Application Configuration
APP_ENV=dev
APP_SECRET=your-secret-key-here
```

### 3. Start Services with Docker

```bash
# Start PostgreSQL and Mailpit services
docker compose up -d
```

This will start:

- PostgreSQL database on port 5432
- Mailpit (email testing) on ports 1025 (SMTP) and 8025 (web interface)

### 4. Database Setup

```bash
# Create database
php bin/console doctrine:database:create

# Run migrations
php bin/console doctrine:migrations:migrate

# (Optional) Load sample data
# php bin/console doctrine:fixtures:load
```

### 5. Build Frontend Assets

```bash
# Build assets for development
npm run dev

# Or watch for changes during development
npm run watch
```

### 6. Start Symfony Development Server

```bash
# Start the Symfony development server
symfony serve -d

# Or use PHP built-in server
php -S localhost:8000 -t public/
```

## Access the Application

- **Main Application**: http://localhost:8000
- **API Documentation**: http://localhost:8000/api/docs

## Development Commands

### Backend (Symfony)

```bash
# Clear cache
php bin/console cache:clear

# Run tests
php bin/phpunit

# Generate new migration
php bin/console make:migration

# Create new entity
php bin/console make:entity

# Create new controller
php bin/console make:controller
```

### Frontend (React/Webpack)

```bash
# Development build with watch mode
npm run watch

# Production build
npm run build

# Development server with hot reload
npm run dev-server
```

## Project Structure

- `src/` - PHP/Symfony backend code
- `assets/` - React components and frontend assets
- `templates/` - Twig templates
- `public/` - Web-accessible files
- `migrations/` - Database migration files

## Key Features

- Quiz management with versioning
- Question and category management
- Client management
- API Platform for REST API
- React frontend with Tailwind CSS
- Email functionality with Mailpit

## Troubleshooting

### Database Connection Issues

- Ensure Docker containers are running: `docker compose ps`
- Check database credentials in `.env.local`
- Verify PostgreSQL is accessible on port 5432

### Frontend Build Issues

- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Check Node.js version compatibility
- Ensure all dependencies are installed

### Symfony Issues

- Clear cache: `php bin/console cache:clear`
- Check file permissions
- Verify PHP version (8.1+)

## Stopping Services

```bash
# Stop Docker services
docker compose down

# Stop Symfony server
symfony server:stop
```
