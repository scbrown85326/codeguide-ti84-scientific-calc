# Tech Stack Document for codeguide-ti84-scientific-calc

This document explains, in everyday language, the technologies chosen for our full-stack scientific calculator project. You don’t need a technical background to understand why each part was selected and how it helps the application work smoothly.

## Frontend Technologies

These are the tools that power what you see and interact with in your browser.

- **Next.js (App Router)**
  - A framework for building web pages and user interfaces. It handles page routing (deciding which content to show on which URL) and lets us run code on the server and in the browser.
  - Why it helps: Fast page loads, easy organization of pages and layouts, and built-in support for both server-side and client-side code.

- **TypeScript**
  - A version of JavaScript with added checks to catch mistakes early. It makes sure our calculator logic (the math engine) is accurate by warning us about mismatched types.
  - Why it helps: Fewer bugs in your calculations, more predictable code, and easier maintenance.

- **shadcn/ui**
  - A library of ready-made, accessible UI components (buttons, cards, dialogs, etc.). We use these building blocks to assemble the calculator display, keypad, and settings panels.
  - Why it helps: Speeds up development and ensures a consistent, polished look.

- **Tailwind CSS v4**
  - A utility-first styling tool that gives us small, reusable CSS classes. We use it to lay out the calculator’s grid, set colors, spacing, and handle dark mode.
  - Why it helps: Precise control over design without writing custom CSS from scratch.

- **React Hooks & Context**
  - Core parts of React (`useState`, `useEffect`, and React Context) manage the calculator’s live data—current input, display value, and mode settings.
  - Why it helps: Easy, built-in way to keep the user interface in sync with the calculator’s state.

## Backend Technologies

These components run on the server, handle data storage, and manage user accounts.

- **Next.js API Routes & Server Actions**
  - Server-side code that handles requests like saving or loading a user’s calculation history.
  - Why it helps: Seamlessly integrates server logic with the frontend framework.

- **Better Auth**
  - A turnkey authentication solution for user registration and login. It securely manages user sessions, password storage, and account redirects.
  - Why it helps: Provides a safe and reliable way for users to create accounts, log in, and keep their data private.

- **PostgreSQL**
  - A powerful relational database for storing structured data. We use it to keep each user’s calculation history, saved variables, and custom settings.
  - Why it helps: Reliable, scalable storage that handles complex queries and large datasets.

- **Drizzle ORM**
  - An object-relational mapping tool that connects our TypeScript code to the PostgreSQL database. It provides type safety so we can write database queries without guessing column names or data types.
  - Why it helps: Ensures we don’t introduce database errors and lets us work with data in a type-safe way.

## Infrastructure and Deployment

This section covers how we prepare, version, and run the app in development and production.

- **Docker**
  - A containerization tool that packages the entire application (frontend, backend, and database tools) into a single environment. Every developer and server runs the same setup.
  - Why it helps: Eliminates "works on my machine" problems, simplifies deployment, and ensures consistent performance everywhere.

- **Git & GitHub**
  - Version control system (Git) and remote repository (GitHub) for tracking every change in the code. Enables team collaboration, code reviews, and history tracking.
  - Why it helps: Safe collaboration, easy rollback of mistakes, and transparent development process.

## Third-Party Integrations

These external services bring extra functionality without building everything from scratch.

- **Better Auth** (see Backend Technologies)
- **Drizzle ORM & PostgreSQL** (see Backend Technologies)

No payment processors or analytics tools are integrated at this stage.

## Security and Performance Considerations

We’ve chosen technologies and patterns that keep your data safe and ensure the calculator runs quickly.

- **Secure Authentication**
  - Better Auth handles password hashing, session management, and protects against common security threats.

- **Data Protection**
  - All sensitive configuration (database credentials, API keys) is stored in environment variables, never hard-coded in the source.

- **Performance Optimizations**
  - **Next.js**: Server-Side Rendering (SSR) and Static Generation reduce load times by precomputing parts of the page.
  - **Tailwind CSS**: Generates only the CSS you use, keeping stylesheet sizes small.
  - **shadcn/ui**: Light, accessible components avoid heavy dependencies.

- **Type Safety**
  - TypeScript and Drizzle ORM catch errors during development, reducing runtime failures.

## Conclusion and Overall Tech Stack Summary

By combining these technologies, we achieve a fast, reliable, and secure scientific calculator:  

- Frontend: Next.js, TypeScript, shadcn/ui, Tailwind CSS, React Hooks  
- Backend: Next.js API Routes, Better Auth, PostgreSQL, Drizzle ORM  
- Infrastructure: Docker, Git & GitHub  

Each tool was chosen to accelerate development, ensure data safety, and provide a smooth user experience. Together, they form a robust foundation for building and scaling a feature-rich, web-based scientific calculator that remembers your history, custom functions, and preferences across devices.