# A-Souq (MERN) - Marketplace Application

## Overview
A full-featured MERN marketplace application with role-based access control (Market, Representative, Manager, User), authentication via JWT and Google OAuth, and file uploads to Google Cloud Storage.

## Quick Start

### Prerequisites
- Node.js 20+
- MongoDB 7+
- Google Cloud account (for GCS uploads and OAuth)

### Installation

#### 1. Clone the repository
```bash
git clone <repo-url>
cd a-souq
```

#### 2. Backend setup
```bash
cd backend
cp .env.example .env  # edit .env with your values
npm install
```

#### 3. Frontend setup
```bash
cd frontend
cp .env.example .env  # edit .env with your values
npm install
```

#### 4. Start the application
```bash
# Using docker-compose (recommended)
docker-compose up -d

# Or manually:
# Start MongoDB: mongod --dbpath ./data/db
# Start backend: cd backend && npm run dev
# Start frontend: cd frontend && npm run dev
```

## Available Scripts

### Backend (`backend/`)
- `npm start` - Start production server (port 3000)
- `npm run dev` - Start development server with nodemon
- `npm test` - Run Jest test suite (61 tests across 7 suites)
- `npm run build` - Verify TypeScript/lint (if configured)

### Frontend (`frontend/`)
- `npm run dev` - Start Vite dev server (port 5173)
- `npm run build` - Build production bundle
- `npm test` - Run frontend tests (if configured)

## API Health Check

### GET /health
Checks backend service and MongoDB connectivity.

**Responses:**
- `200 OK` - Service is up and DB is connected
- `503 Service Unavailable` - DB connection failed

Example:
```bash
curl http://localhost:3000/health
```

## API Routes

### Authentication (`/auth/*`)
- `/auth/user/login` / `/auth/user/register` / `/auth/user/forgot-password`
- `/auth/market/login` / `/auth/market/register` / `/auth/market/forgot-password`
- `/auth/representative/login` / `/auth/representative/register` / `/auth/representative/forgot-password`
- `/auth/manger/login` / `/auth/manger/register`

### Public & Catalog
- `/product` - Product listings (approved only)
- `/mission` - Mission management

### Admin & Roles
- `/auth/manger` - Manager operations
- `/product` - Full CRUD (manager/approved)
- `/mission` - Full CRUD (manager)

## Architecture

### Roles
- `user` - Standard customer
- `representative` - Store representative
- `manger` - Administrator/manager
- `market` - Market entity (referenced by products)

### Key Directories
- `backend/model/` - Mongoose schemas
- `backend/router/` - Express routers
- `backend/controller/` - Route handlers
- `backend/middleware/` - Auth, error handling, rate limiting
- `backend/services/` - Extracted business logic
- `backend/utils/` - Utility functions (file upload, pagination, etc.)
- `frontend/src/` - React + RTL + CSS Modules
- `frontend/src/Config/axiosConfige.js` - Axios instance with interceptors

### Security
- Helmet headers enabled
- CORS restricted via `ALLOWED_ORIGINS` env var
- Rate limiting on all auth endpoints (100 req/15min default, 5 in test)
- JWT authentication with Bearer token scheme
- Google OAuth role-mapped on login

## Database
- MongoDB with Mongoose ODM
- Key collections: users, markets, representatives, managers, missions, products, orders, messages
- See `backend/model/` for schema definitions

## File Uploads
- Local development: `uploads/` directory (see `.dockerignore`)
- Production: Google Cloud Storage via `@google-cloud/storage`
- Credentials loaded via Application Default Credentials (ADC) or `GCP_PROJECT_ID`/`GCP_BUCKET_NAME` env vars
- Magic-byte validation + sharp compression + unique filename generation

## CI/CD
- GitHub Actions workflow at `.github/workflows/ci.yml`
- Pipeline: lint → test → build → security scan
- Run locally: `npm run ci` (if script defined)

## Learn More
- React: https://react.dev/
- Vite: https://vitejs.dev/
- Express: https://expressjs.com/
- MongoDB + Mongoose: https://mongoosejs.com/
- Google Cloud Storage: https://cloud.google.com/storage