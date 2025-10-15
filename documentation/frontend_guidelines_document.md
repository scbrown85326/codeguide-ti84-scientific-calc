# Frontend Guideline Document for codeguide-ti84-scientific-calc

## Frontend Architecture

Our frontend is built on Next.js (App Router) with React and TypeScript. Here’s how it fits together:

• Framework & Routing: Next.js App Router enables file-based routing, server components, and server actions. It gives us built-in support for SSR/SSG, API routes, and dynamic imports.  
• UI Library: We use `shadcn/ui` for accessible, composable React components (Button, Card, Dialog, etc.).  
• Styling: Tailwind CSS v4 provides a utility-first approach for rapid styling and responsive design.  
• State & Data: React’s built-in hooks (`useState`, `useEffect`) and Context API handle UI state. We recommend augmenting with a lightweight state library (e.g., Zustand or Jotai) as complexity grows.  
• Auth & Data Fetching: Better Auth for user authentication flows, and Next.js Server Actions (or API routes) for data operations.  
• Tooling & Environment: TypeScript ensures type safety across UI and logic. Docker standardizes dev and production environments.  

This architecture scales easily: adding new pages is just adding new `app/` files, and components live in `components/` for reuse. Tailwind’s JIT compiler and Next.js code splitting keep performance high even as the app grows.

## Design Principles

We follow three core principles:

1. Usability:  
   • Clear, consistent layouts (calculator display, keypad, history sidebar).  
   • Intuitive interactions (hover/focus states on keys, keyboard support).  
2. Accessibility:  
   • WCAG-compliant color contrast.  
   • Semantic HTML (buttons, labels) and ARIA attributes on custom components.  
   • Keyboard navigation and screen-reader support via `shadcn/ui`.  
3. Responsiveness:  
   • Mobile-first design with Tailwind’s responsive utilities (`sm:`, `md:`, `lg:`).  
   • Flexible grid layout for keypad that adapts to different screen sizes.  

These principles guide every UI decision, from spacing and typography to focus rings and error messages.

## Styling and Theming

### Styling Approach
• Utility-first CSS with Tailwind v4—no BEM or heavy pre-processors.  
• PurgeCSS is built in, removing unused classes for optimal bundle size.  

### Theming
• Light/dark mode via Tailwind’s dark variant (`dark:`).  
• Theme toggle persists in user settings (local storage + React Context).  

### Visual Style & Palette
We adopt a clean, flat, modern look:  
• Primary: #2563EB (blue-600)  
• Secondary: #10B981 (emerald-500)  
• Background (light): #F9FAFB  
• Surface (light): #FFFFFF  
• Background (dark): #1F2937  
• Surface (dark): #374151  
• Text (light mode): #111827  
• Text (dark mode): #F3F4F6  
• Accent/Error: #DC2626  
• Success: #16A34A  

All colors are defined in `tailwind.config.js` under `theme.extend.colors` for consistency.

### Typography
• Font family: Inter, a modern sans-serif optimized for legibility.  
• Headings: 600 weight; Body: 400 weight.  
• Base font size: 16px with relative rem sizing.

## Component Structure

We embrace a component-based architecture:

• `app/`: Page and layout components powered by Next.js (e.g., `app/dashboard/layout.tsx`).  
• `components/ui/`: Generic UI primitives (`Button.tsx`, `Card.tsx`, `Dialog.tsx`).  
• `components/calculator/`: Calculator-specific components (`Calculator.tsx`, `Display.tsx`, `Keypad.tsx`, `Key.tsx`).  
• `lib/`: Core logic and utility functions (`calculator-engine.ts`, data-formatting helpers).  

Each component is small, focused, and reusable. Props and hooks encapsulate behavior, making maintenance and testing straightforward.

## State Management

### Local & Shared State
• Local UI state: React `useState` for simple values (current input, display value).  
• Side effects: `useEffect` for syncing with local storage or fetching initial data.  
• Cross-component state: React Context provides theme and auth info globally.  

### Advanced State (Recommended)
For complex calculator modes, memory slots, and history syncing, we suggest a dedicated store like Zustand or Jotai. Benefits:  
• Centralized logic.  
• Easy developer debugging (DevTools).  
• Fine-grained updates for performance.

## Routing and Navigation

• File-based routing under `app/`.  
• Public pages: `/` (landing), `/sign-up`, `/sign-in`.  
• Protected dashboard: `/dashboard` uses a layout that checks auth and redirects if needed.  
• Nested routes: `/dashboard/history`, `/dashboard/settings` can be added as subpages.  

Navigation is handled with Next.js `Link` components and the `useRouter` hook for programmatic redirects after login/signup.

## Performance Optimization

• Code splitting: Next.js automatically splits by route and dynamic `import()`.  
• Lazy loading: Heavy components (e.g., graphing module) loaded only when needed.  
• Tree shaking: Unused code from `shadcn/ui` and other libraries is dropped.  
• Tailwind purge: Removes unused CSS classes from production builds.  
• Image & asset optimization: Next.js `next/image` for responsive images and caching.  
• Caching & CDN: Static assets served via Vercel (or any CDN), and server responses are cached where appropriate.

## Testing and Quality Assurance

### Unit Tests
• Jest with TypeScript support for testing `lib/calculator-engine.ts`.  
• Extensive coverage of operators, edge cases (division by zero), and parsing logic.  

### Component & Integration Tests
• React Testing Library for rendering `Display`, `Keypad`, and full `Calculator` flows.  
• Mock Better Auth and API calls to test protected flows.  

### End-to-End Tests
• Cypress (or Playwright) for simulating real user interactions: signup → login → perform calculations → view history.  

### Linting & Formatting
• ESLint with TypeScript rules and `shadcn/ui` plugin.  
• Prettier for consistent code style.  
• Git hooks (Husky) to run linting and tests before commits.

## Conclusion and Overall Frontend Summary

This frontend guideline lays out a clear, scalable architecture using Next.js, TypeScript, Tailwind CSS, and `shadcn/ui`. We emphasize:  

• Component reusability and separation of concerns (UI vs. logic).  
• Accessibility, responsiveness, and usability at every level.  
• A modern, flat design with dark mode and a defined color palette.  
• Robust state management and performance optimizations (lazy loading, code splitting).  
• Comprehensive testing strategy (unit, integration, E2E) and strong developer tooling (ESLint, Prettier, Docker).  

Together, these guidelines ensure a maintainable, high-performance scientific calculator application that delivers a polished user experience and meets the needs of both end users and developers.