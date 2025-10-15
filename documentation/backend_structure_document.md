# Backend Structure Document

This document outlines the backend setup for the `codeguide-ti84-scientific-calc` project. It explains the architecture, database, APIs, hosting, infrastructure, and more, using clear language so that anyone can understand how the backend works.

## 1. Backend Architecture

- **Framework & Runtime**
  - Next.js (App Router) running on Node.js
  - Server Components and Server Actions for data fetching and mutations
- **Design Patterns**
  - **MVC-lite**: Pages/layouts handle views, API routes ― or Server Actions ― act as controllers, and Drizzle ORM models represent the data layer
  - **Modular Components**: Separation of `lib/` (business logic), `components/` (UI), and `db/` (data schema)
- **Key Libraries**
  - Drizzle ORM for type-safe database access
  - Better Auth for user authentication flows
  - shadcn/ui + Tailwind CSS for UI components (server-rendered and client interactivity)
- **Scalability**
  - Serverless functions on Vercel (or another provider) auto-scale with traffic
  - Horizontal scaling of database via managed PostgreSQL clustering
- **Maintainability**
  - Clear folder structure for logic, UI, and data
  - TypeScript across the board ensures compile-time checks
  - Dockerfile included for consistent environments
- **Performance**
  - Server Components reduce client bundle size
  - Drizzle ORM uses prepared statements and connection pooling
  - CDN caching for static assets and edge caching for API responses

## 2. Database Management

- **Technology**
  - PostgreSQL (relational database)
  - Drizzle ORM provides a typesafe interface
- **Data Structure**
  - **Users**: Authentication details, profile information
  - **Calculation History**: User-specific past calculations
  - **User Settings**: Preferences like theme, angle mode (degrees/radians), saved functions
- **Storage & Access**
  - Connection pooling via pg-pool (handled by Drizzle)
  - Migrations managed by Drizzle CLI
  - Backup/restore managed by your cloud provider (e.g., daily snapshots)
- **Best Practices**
  - Use transactions for multi-step writes (e.g., saving history + updating settings)
  - Index frequently queried columns (e.g., `user_id` on history table)
  - Encrypt sensitive fields at rest (e.g., using PostgreSQL’s native encryption extensions)

## 3. Database Schema

**Human-Readable Format**

- Users table: stores login credentials and profile data
- Calculation_History table: stores each calculation expression, result, timestamp, linked to a user
- User_Settings table: stores preferences like theme and calculator mode per user

**SQL Schema (PostgreSQL)**

```sql
-- Users table
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Calculation history table
CREATE TABLE calculation_history (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  expression TEXT NOT NULL,
  result TEXT NOT NULL,
  calculated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE INDEX idx_history_user ON calculation_history(user_id);

-- User settings table
CREATE TABLE user_settings (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  theme TEXT DEFAULT 'light',       -- 'light' or 'dark'
  angle_mode TEXT DEFAULT 'degrees', -- 'degrees' or 'radians'
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
CREATE UNIQUE INDEX idx_settings_user ON user_settings(user_id);
```

## 4. API Design and Endpoints

- **Approach**: RESTful endpoints implemented as Next.js API routes or Server Actions

### Authentication (Better Auth)
- `POST /api/auth/signup` — Register a new user
- `POST /api/auth/signin` — Log in and receive a session token
- `POST /api/auth/signout` — Invalidate the session

### Calculator Data
- `GET /api/history` — Fetch the current user’s calculation history
- `POST /api/history` — Save a new calculation (body: `expression`, `result`)
- `DELETE /api/history/:id` — Remove a specific history record
- `GET /api/settings` — Retrieve user preferences
- `PUT /api/settings` — Update theme or angle mode (body: `theme`, `angle_mode`)

### How Frontend Talks to Backend
- Server Components call `await getHistory()` on initial page load
- Client Actions or React hooks (`fetch('/api/history')`) post new calculations
- Auth middleware protects `/api/*` by verifying session tokens

## 5. Hosting Solutions

- **Next.js App**
  - Deployed on Vercel (recommended) or Netlify for serverless functions
  - Benefits: automatic scaling, global Edge Network, built-in SSL, zero-config CI/CD
- **PostgreSQL Database**
  - Hosted on Supabase, Heroku Postgres, AWS RDS, or DigitalOcean Managed Database
  - Benefits: automated backups, easy scaling, high availability
- **Docker Support**
  - A Dockerfile is provided for local development or for deploying to container platforms (AWS ECS/Fargate, Google Cloud Run)

## 6. Infrastructure Components

- **Load Balancer / Edge Network**
  - Vercel’s Edge Network automatically distributes traffic
- **Caching**
  - CDN for static assets (JS, CSS, images)
  - Edge caching of API responses (e.g., last 10 history items)
  - In-memory cache or Redis (optional) for frequently used data (e.g., user settings)
- **Content Delivery Network (CDN)**
  - Static assets served from Vercel’s global CDN endpoints
- **Connection Pooling**
  - Managed via Drizzle/pg-pool to optimize database connections

## 7. Security Measures

- **Authentication & Authorization**
  - Better Auth handles password hashing, session tokens, secure cookies
  - All `/api/*` routes check user session before proceeding
- **Data Encryption**
  - TLS (HTTPS) in transit for all network traffic
  - At-rest encryption via managed database provider
- **Input Validation & Sanitization**
  - Validate API request bodies using schemas (e.g., Zod or Joi)
  - ORM parameter binding to prevent SQL injection
- **Environment Variables**
  - Store secrets (DB connection, auth keys) in provider’s secret store or `.env` files (never checked into Git)
- **Rate Limiting**
  - Optional middleware to throttle API requests and prevent abuse

## 8. Monitoring and Maintenance

- **Logging & Error Tracking**
  - Vercel’s built-in logs for serverless functions
  - Integration with Sentry for exception tracking and performance monitoring
- **Metrics & Alerts**
  - Monitor CPU, memory, and response times via Vercel dashboard or third-party (Datadog, New Relic)
- **Database Health**
  - Automated backups and health checks from the managed DB provider
  - Alerting on slow queries or high connection counts
- **CI/CD**
  - GitHub Actions or Vercel’s built-in pipeline runs lint, type checks, and Drizzle migrations on each commit
- **Maintenance**
  - Scheduled dependency updates using Dependabot
  - Periodic review of database indexes and query plans

## 9. Conclusion and Overall Backend Summary

This backend is built on a modern, serverless-friendly stack that prioritizes scalability, maintainability, and performance. Next.js and Drizzle ORM provide a type-safe foundation, Better Auth secures user accounts, and PostgreSQL ensures reliable data storage. By leveraging Vercel’s hosting and CDN, the app can grow with minimal operational overhead. Rich API endpoints allow the frontend to save and load user history and settings seamlessly, while monitoring, security, and backup strategies protect both data and users. This setup aligns perfectly with the goal of delivering a personalized, robust, scientific calculator experience across devices.