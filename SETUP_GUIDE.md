# 2easy Real Estate Dashboard - Setup Guide

## Project Status

✅ **Project structure created successfully!**

The following has been set up:
- Root workspace configuration
- Frontend (React + TypeScript + Vite)
- Backend (Node.js + Express + TypeScript)
- Directory structure for all features
- Configuration files (TypeScript, ESLint, Tailwind, etc.)

## Prerequisites

Before you can run this project, you need to install:

### 1. Node.js and npm

**macOS (using Homebrew):**
```bash
# Install Homebrew if not installed
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install Node.js (includes npm)
brew install node
```

**Alternative - Download directly:**
Visit https://nodejs.org/ and download the LTS version for macOS.

**Verify installation:**
```bash
node --version  # Should show v18.x.x or higher
npm --version   # Should show 9.x.x or higher
```

### 2. Git (for version control)

```bash
# Install Xcode Command Line Tools (includes Git)
xcode-select --install
```

### 3. Supabase Account

1. Go to https://supabase.com
2. Sign up for a free account
3. Create a new project
4. Save your project URL and API keys (you'll need them later)

### 4. Mapbox Account (for maps feature)

1. Go to https://www.mapbox.com
2. Sign up for a free account
3. Create an access token
4. Save the token (you'll need it later)

## Installation Steps

Once Node.js is installed, follow these steps:

### Step 1: Install Dependencies

```bash
# From the project root directory
cd /Users/home/Documents/2easy

# Install root dependencies
npm install

# Install frontend dependencies
cd frontend
npm install

# Install backend dependencies
cd ../backend
npm install
```

### Step 2: Set Up Environment Variables

#### Frontend Environment Variables

```bash
# Copy the example file
cp frontend/.env.example frontend/.env

# Edit frontend/.env and fill in your credentials:
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
VITE_MAPBOX_API_KEY=your-mapbox-key
VITE_API_BASE_URL=http://localhost:3001/api/v1
```

#### Backend Environment Variables

```bash
# Copy the example file
cp backend/.env.example backend/.env

# Edit backend/.env and fill in your credentials:
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_KEY=your-service-key
JWT_SECRET=generate-a-random-secret-key-here
PORT=3001
NODE_ENV=development
```

### Step 3: Initialize Git Repository

```bash
cd /Users/home/Documents/2easy
git init
git add .
git commit -m "Initial project setup"
```

### Step 4: Set Up Supabase Database

#### Option A: Using Supabase CLI (Recommended)

```bash
# Install Supabase CLI
npm install -g supabase

# Link to your project
supabase login
supabase link --project-ref your-project-ref

# Run migrations (once they're created)
supabase db push
```

#### Option B: Using Supabase Dashboard

1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Run the migration SQL files located in `supabase/migrations/`
4. Run the seed files located in `supabase/seed/`

## Running the Application

### Development Mode

```bash
# From project root - runs both frontend and backend
npm run dev

# Or run separately:
# Terminal 1 - Frontend
cd frontend && npm run dev

# Terminal 2 - Backend
cd backend && npm run dev
```

The application will be available at:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3001
- API Health Check: http://localhost:3001/health

### Production Build

```bash
# Build both frontend and backend
npm run build

# Start production server
cd backend && npm start
```

## Project Structure

```
2easy/
├── frontend/                 # React frontend
│   ├── src/
│   │   ├── components/       # Reusable UI components
│   │   ├── features/         # Feature-specific components
│   │   ├── hooks/            # Custom React hooks
│   │   ├── services/         # API services
│   │   ├── store/            # State management
│   │   ├── types/            # TypeScript types
│   │   ├── utils/            # Utility functions
│   │   ├── App.tsx           # Root component
│   │   └── main.tsx          # Entry point
│   ├── public/               # Static assets
│   └── package.json
│
├── backend/                  # Node.js backend
│   ├── src/
│   │   ├── routes/           # API routes
│   │   ├── controllers/      # Request handlers
│   │   ├── services/         # Business logic
│   │   ├── repositories/     # Database access
│   │   ├── middleware/       # Express middleware
│   │   ├── models/           # Data models
│   │   ├── utils/            # Utility functions
│   │   ├── config/           # Configuration
│   │   └── index.ts          # Server entry point
│   └── package.json
│
├── supabase/                 # Database
│   ├── migrations/           # Database migrations
│   └── seed/                 # Mock data seeds
│
├── shared/                   # Shared code
│   └── types/                # Shared TypeScript types
│
├── docs/                     # Documentation
├── package.json              # Root workspace config
└── README.md                 # Project documentation
```

## Next Steps

After installation, the next phase of development includes:

1. **Database Schema** (supabase/migrations/)
   - Create tables for properties, valuations, metrics, etc.
   - Set up Row Level Security (RLS) policies
   - Create indexes for performance

2. **Mock Data** (supabase/seed/)
   - Generate realistic property data
   - Create sample users and portfolios
   - Populate market insights

3. **Authentication**
   - Backend auth middleware
   - Frontend auth context and pages
   - Protected routes

4. **Core Features**
   - Onboarding flow
   - Dashboard layout
   - Property valuation
   - Rental performance
   - Market insights
   - Financial overview
   - Portfolio management

5. **Advanced Features**
   - AI-powered insights
   - Automated reports
   - Tenant management
   - Predictive analytics

## Common Issues & Solutions

### Port Already in Use

```bash
# If port 3001 or 5173 is in use, kill the process:
lsof -ti:3001 | xargs kill
lsof -ti:5173 | xargs kill
```

### Module Not Found Errors

```bash
# Clear npm cache and reinstall
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### TypeScript Errors

```bash
# Run type check
npm run type-check

# If issues persist, try:
rm -rf node_modules
npm install
```

## Testing

```bash
# Run all tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run E2E tests
npm run test:e2e

# Check coverage
npm run test:coverage
```

## Linting & Formatting

```bash
# Lint all code
npm run lint

# Type check all TypeScript
npm run type-check
```

## Deployment

Refer to the main README.md for deployment instructions for:
- Frontend (Vercel/Netlify)
- Backend (Railway/Render/Heroku)
- Database (Supabase - already hosted)

## Getting Help

- Check the implementation plan: `.claude/plans/elegant-drifting-hanrahan.md`
- Check the README: `README.md`
- Check the product spec: `CLAUDE.md`

## Development Timeline

Based on the implementation plan, the full application development is estimated at **11-16 weeks** for production-ready quality with all features.

Current phase: **Step 1 - Project Initialization** ✅ COMPLETE

Next phase: **Step 2 - Database Schema & Mock Data**
