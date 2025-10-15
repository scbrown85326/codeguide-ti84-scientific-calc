# Project Requirements Document

## 1. Project Overview

The **codeguide-starter-fullstack** repository is a modern boilerplate for scaffolding a full-stack web application. In this project, it serves as the foundation to build a **web-based scientific calculator** similar to a TI-84. The template comes with user authentication, a dashboard layout, database integration, component library, theming, and infrastructure setup so you can focus on the calculator logic and UI.

This calculator app is being built to give users a powerful, account-backed tool they can access anywhere. Key objectives are: (1) let users sign up and securely log in, (2) give them a responsive, feature-rich calculator interface, (3) store calculation history and custom settings in a database, and (4) ensure high reliability and maintainability. Success criteria include: users can register and log in, perform scientific calculations accurately, view and manage their history, and switch between light and dark modes seamlessly.

## 2. In-Scope vs. Out-of-Scope

**In-Scope (Version 1.0):**
- User registration and login via Better Auth.  
- Protected dashboard where the calculator is rendered.  
- Core scientific calculator UI with display, keypad, and mode indicators (DEG/RAD).  
- Calculation engine for basic and scientific operations (trigonometry, exponents, logs).  
- PostgreSQL database integration via Drizzle ORM for saving and retrieving calculation history and user settings.  
- Light and dark mode theming using Tailwind CSS.  
- Unit tests for the calculation engine (using Jest).  

**Out-of-Scope (Later Phases):**
- Graphing capabilities (plotting functions).  
- Advanced program editing (TI-84 programs).  
- Mobile-native versions (iOS/Android).  
- Third-party integrations (e.g., cloud storage beyond default database).  
- Multi-language localization.  

## 3. User Flow

1. A new user visits the public landing page and clicks "Sign Up." They enter their email and password, complete registration via Better Auth, then are redirected to the protected dashboard. An existing user clicks "Sign In," authenticates, and arrives at the same dashboard.

2. On the dashboard, the user sees the calculator’s main display at the top, a grid keypad below, and a side panel listing past calculations. They input an expression (e.g., `sin(45) + 3^2`), press "=", and see the result. They can toggle between light/dark mode and view or clear their history. All operations get saved automatically to their account. 

## 4. Core Features

- **User Authentication**: Registration, login, logout, password reset using Better Auth.  
- **Protected Dashboard**: Next.js App Router layout that wraps the `Calculator` component for authenticated users only.  
- **Scientific Calculator UI**: `Display`, `Keypad`, and `Key` components built with shadcn/ui and Tailwind CSS.  
- **Calculation Engine**: `lib/calculator-engine.ts` with functions for parsing expressions, handling operator precedence, and computing results.  
- **History & Settings**: API routes or server actions to save and fetch user’s calculation history and preference (DEG/RAD) to/from PostgreSQL via Drizzle ORM.  
- **Theming**: Light and dark mode switch stored in user settings or local storage.  
- **Testing**: Jest-based unit tests covering parsing logic, all operators, edge cases (division by zero, invalid syntax).  

## 5. Tech Stack & Tools

- **Frontend Framework**: Next.js (App Router) with React and TypeScript.  
- **UI Library**: shadcn/ui components + Tailwind CSS v4 for styling.  
- **Backend & Server**: Next.js Server Components and API Routes (or Server Actions).  
- **Authentication**: Better Auth (credential-based auth).  
- **Database**: PostgreSQL accessed via Drizzle ORM (type-safe schema definitions).  
- **State Management**: React `useState` / `useEffect` / Context for simple state; consider Zustand for advanced scenarios.  
- **Testing**: Jest for unit tests, React Testing Library for component tests.  
- **Containerization**: Docker for dev and production environment consistency.  

## 6. Non-Functional Requirements

- **Performance**: Calculator UI should respond to key presses under 50ms. Server requests (save/load history) under 200ms latency.  
- **Security**: All API endpoints require authentication; use HTTPS; secure cookies or tokens. Protect against XSS/CSRF.  
- **Scalability**: Database schema supports large history tables. Code structure allows adding new features (graphing) without major refactors.  
- **Usability**: Accessible keyboard navigation for keypad, ARIA labels for screen readers, high contrast in both themes.  
- **Reliability**: 99.9% uptime for critical auth and save/load operations.  

## 7. Constraints & Assumptions

- **Better Auth** is available and configured with environment variables (client ID, secrets).  
- **PostgreSQL** instance is provisioned and accessible from the Next.js app.  
- **Drizzle ORM** will generate type-safe queries; migrations are applied before running the app.  
- **Tailwind CSS** configuration is in place with dark mode support toggled via a CSS class.  
- The calculator engine will be built in-house; no external math library unless explicitly adopted.  

## 8. Known Issues & Potential Pitfalls

- **Expression Parsing Complexity**: Building a robust parser (Shunting-Yard algorithm) can be tricky. Mitigation: write comprehensive unit tests and consider using a battle-tested library (math.js) if time is short.  
- **State Management Overhead**: As scientific functions and modes increase, React Context alone may bloat. Mitigation: introduce Zustand or Jotai early if state logic becomes hard to follow.  
- **Database Rate Limits**: If a user generates very frequent save operations (every key press), it could overload the database. Mitigation: batch saves or debounce history writes.  
- **UI Responsiveness**: Large history lists could slow down render. Mitigation: paginate or virtualize history panel.  
- **Auth Edge Cases**: Handle token expiration, password resets, and session expiry gracefully.  

---

This PRD provides a clear, unambiguous foundation for the AI to generate subsequent technical documents (Tech Stack Document, Frontend Guidelines, Backend Structure, etc.) without missing details or assumptions.