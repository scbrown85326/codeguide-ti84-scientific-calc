# Security Guidelines for codeguide-ti84-scientific-calc

This document outlines the mandatory security practices and controls for the `codeguide-ti84-scientific-calc` project—an authenticated, full-stack scientific calculator built on Next.js, Better Auth, Drizzle ORM, PostgreSQL, and `shadcn/ui`. Adherence to these guidelines ensures a robust, secure foundation for user data and application logic.

---

## 1. Authentication & Access Control

### 1.1 Secure Authentication Flow
- Use Better Auth’s strongest supported hashing algorithm (bcrypt or Argon2) with unique salts per user.  
- Enforce a password policy: minimum 12 characters, upper/lowercase, digits, special characters.  
- Throttle login attempts (e.g., max 5 failed attempts per IP in 15 minutes).  
- Implement Multi-Factor Authentication (MFA) for sensitive operations (e.g., profile updates, data exports).

### 1.2 Session & Token Management
- Use HTTP-only, Secure, SameSite=Strict cookies for session tokens.  
- Regenerate session identifiers upon authentication to prevent fixation.  
- Enforce both idle timeout (e.g., 15min) and absolute session expiration (e.g., 24h).  
- Provide a server-side logout that invalidates sessions and tokens.

### 1.3 Role-Based Access Control (RBAC)
- Define roles (e.g., `user`, `admin`).  
- Every API route and page must check `req.user.role` before returning data.  
- Deny by default: restrict all endpoints unless explicitly allowed.

---

## 2. Input Validation & Processing

### 2.1 Server-Side Validation
- Never trust client payloads. Validate all fields in API handlers and Next.js Server Actions.  
- Use Zod or Yup schemas to enforce types, ranges (e.g., valid calculator expressions), and lengths.

### 2.2 Prevent Injection Attacks
- Use Drizzle ORM’s parameterized queries—never interpolate user input into raw SQL.  
- Sanitize expression inputs passed to the calculation engine. If using `math.js`, enable a safe subset of functions to prevent prototype pollution.

### 2.3 Cross-Site Scripting (XSS)
- Escape and encode all user-stored data (e.g., custom function names) when rendering in React.  
- Use React’s automatic escaping for text nodes; avoid `dangerouslySetInnerHTML` unless input is sanitized through a vetted library.
- Implement a strict Content Security Policy (CSP) via Next.js headers to block untrusted script execution.

### 2.4 Redirects & URL Handling
- Maintain an allow-list of internal routes for any redirect parameters (e.g., `next=/dashboard`).  
- Reject or default unknown targets to a safe location (`/dashboard`).

---

## 3. Data Protection & Privacy

### 3.1 Encryption
- Enforce TLS 1.2+ for all HTTP traffic. Terminate TLS at the Next.js edge or a reverse proxy (e.g., NGINX).  
- Use `pgsslmode=require` in your PostgreSQL connection string to enforce encrypted database connections.  
- Encrypt sensitive PII and custom settings at rest if required by regulation (e.g., AES-256).

### 3.2 Secrets Management
- Store secrets (DB credentials, JWT private keys) in a dedicated vault (e.g., AWS Secrets Manager).  
- Do not commit `.env` files to source control. Use environment injection in CI/CD pipelines.

### 3.3 Logging & Error Handling
- Sanitize logs: never record passwords, full tokens, or PII.  
- Return generic error messages to clients (e.g., “Invalid request”) and log details internally.  
- Disable Next.js debug mode in production (`NEXT_PUBLIC_NODE_ENV=production`).

---

## 4. API & Service Security

### 4.1 HTTPS & CORS
- Enforce HTTPS in production: redirect HTTP to HTTPS at the edge.  
- Configure CORS to allow only trusted origins (`https://yourdomain.com`).

### 4.2 Rate Limiting & Throttling
- Apply per-IP and per-user rate limits on calculator-related API endpoints (e.g., saving history).  
- Integrate a middleware like `express-rate-limit` or Vercel Edge Rate Limiter.

### 4.3 Minimal Data Exposure
- API responses should include only the necessary fields (e.g., calculation result, timestamp), never internal IDs or user credentials.
- Use proper HTTP verbs:  
  • `GET /api/history` to fetch  
  • `POST /api/history` to save

---

## 5. Web Application Security Hygiene

### 5.1 Anti-CSRF
- Use synchronizer tokens for state-changing requests in Next.js (built-in in App Router).  
- Verify the `Referer` or `Origin` header on sensitive POST/PUT/DELETE actions.

### 5.2 Security Headers
- **Strict-Transport-Security:** `max-age=63072000; includeSubDomains; preload`  
- **X-Content-Type-Options:** `nosniff`  
- **X-Frame-Options:** `DENY`  
- **Referrer-Policy:** `no-referrer-when-downgrade`  
- **Content-Security-Policy:** restrict scripts/styles to self and SRI-verified CDNs.

### 5.3 Secure Client-Side Storage
- Avoid storing tokens or sensitive data in `localStorage` or `sessionStorage`.  
- Rely on secure, HTTP-only cookies for session management.

### 5.4 Subresource Integrity (SRI)
- For any CDN-hosted scripts or styles, include integrity hashes to prevent tampering.

---

## 6. Infrastructure & Configuration Management

### 6.1 Docker Hardening
- Use minimal, up-to-date base images (e.g., `node:20-alpine`).  
- Run the application as a non-root user inside the container.  
- Scan Docker images for vulnerabilities (e.g., with Trivy).

### 6.2 Server & Network Configuration
- Expose only necessary ports (e.g., 3000).  
- Disable unused services and remove default accounts on the host.  
- Keep OS, Docker, and dependencies patched with automated updates where possible.

### 6.3 Production vs. Development
- Use separate environments and secrets for dev, staging, and production.  
- Disable verbose logs, debugging routes, and diagnostic endpoints in production.

---

## 7. Dependency Management

- Maintain a lockfile (`package-lock.json`) for deterministic installs.  
- Regularly run SCA tools (e.g., Dependabot, npm audit) to detect & remediate vulnerable packages.  
- Review and vet new dependencies—prefer actively maintained libraries with strong community trust.
- Remove unused dependencies to minimize the attack surface.

---

## 8. Additional Considerations for Calculator Logic

- If using a third-party math library, restrict available functions and sanitize inputs to prevent prototype pollution or unauthorized code execution.  
- Write extensive unit tests for expression parsing and edge cases to prevent logic flaws that could lead to denial-of-service or data corruption.

---

By following these principles and controls, the `codeguide-ti84-scientific-calc` application will be resilient to common web threats, protect user data, and maintain integrity across its full-stack architecture. Regularly revisit and update these guidelines as the project evolves and new threat vectors emerge.