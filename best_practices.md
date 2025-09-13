# 📘 Project Best Practices

## 1. Project Purpose
A React + TypeScript + Vite single‑page application for managing tasks. It supports member assignment, categories, priorities, search/filtering, grouping, sorting, pagination, light/dark mode, and simple local authentication. All data is stored in the browser via localStorage; there is no backend.

## 2. Project Structure
- Root
  - `index.html`: SPA HTML shell mounting `#root` and loading `src/main.tsx`.
  - `vite.config.ts`: Vite configuration using `@vitejs/plugin-react-swc`.
  - `tailwind.config.cjs`, `postcss.config.cjs`: Tailwind and PostCSS setup; dark mode via `class`.
  - `package.json`: Scripts and dependencies.
- `src/`
  - `main.tsx`: Entry point creating the React root and rendering `<App />`.
  - `index.css`: Tailwind directives and global styles.
  - `App.tsx`: Top-level auth gate; manages session state via localStorage and renders `<Home />` when authenticated.
  - `pages/`
    - `Home.tsx`: Feature hub. Holds todo list state, filters, sorting, pagination, and composes UI.
  - `components/`
    - UI and feature components: `Header`, `Auth`, `Login`, `TodoForm`, `Filter`, `TodoCounter`, `TodoList`, `TodoItem`, `ManageLists`.
  - `hooks/`
    - `useLocalStorage.ts`, `useLocalStorageList.ts`: Reusable hooks to persist state to localStorage.

Guidance
- Keep domain types (e.g., `Todo`, `Priority`) in a shared module (e.g., `src/domain/types.ts`) instead of importing from page files. This reduces coupling.
- Centralize storage keys (e.g., `membersList`, `categoriesList`, `todos`, etc.) in `src/constants/storageKeys.ts` to avoid inconsistencies.

## 3. Test Strategy
Current codebase does not include tests. Recommended approach:
- Frameworks
  - Unit and component tests: Vitest + React Testing Library + jsdom.
  - Optional E2E: Playwright or Cypress.
- Setup
  - Install: `vitest`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`, `jsdom`.
  - Configure `vitest` in `vite.config.ts` or `vitest.config.ts` with `environment: 'jsdom'`.
- Organization
  - Co-locate tests next to code as `*.test.ts(x)` or use `__tests__/` directories.
  - Example structure: `src/components/TodoList.test.tsx`, `src/hooks/useLocalStorage.test.ts`.
- What to test
  - Hooks: persistence behavior, error handling on JSON parse/set failures.
  - Components: rendering, interactions (add/edit/delete, toggle done), filtering/sorting/grouping/pagination effects, dark mode toggle.
  - Auth: login/register flows; validation and error messages.
- Mocking & utilities
  - Mock `localStorage` with a simple in-memory implementation or `vi.spyOn(window.localStorage, 'getItem')`.
  - Use fake timers for time-based fields (e.g., `Date.now()` ids) to produce deterministic outputs.
- Coverage expectations
  - Aim for ~80%+ statements/branches for core logic (hooks, Home page data operations).

## 4. Code Style
- Language/TypeScript
  - Use explicit prop and state types; prefer `import type { ... }` when importing types only.
  - Extract shared types (`Todo`, `Priority`, member type) into `src/domain/types.ts`.
  - Prefer readonly/immutable updates when mutating state (use spread and map/filter as done).
- React
  - Functional components with hooks only; avoid legacy patterns.
  - Derive state rather than duplicating (e.g., filtered/sorted lists from `todos`).
  - Memoize heavy derived computations with `useMemo` if performance becomes an issue (lists with thousands of items).
  - Keep event handlers stable with `useCallback` where prop drilling causes unnecessary re-renders.
- Naming
  - Components: PascalCase files and exports (already followed).
  - Variables/functions: camelCase.
  - Storage keys and domain terms: consistent casing and vocabulary (choose “categories” or “tags”, not both).
- Comments & docs
  - Add JSDoc to hooks describing behavior and edge cases (e.g., JSON parse failures, SSR constraints).
  - Keep UI strings in a constants/i18n file if further localization is expected (current strings are in French).
- Error handling
  - Wrap localStorage read/write in try/catch (already present) and fall back gracefully.
  - Validate user inputs (trim strings, prevent empty or duplicate values, already partially implemented).
  - Never store sensitive information like passwords in plain text localStorage in production.

## 5. Common Patterns
- Persistence via custom hooks
  - `useLocalStorage` and `useLocalStorageList` encapsulate serialization and syncing.
  - Always prefer using these hooks over direct `localStorage` access to keep behavior consistent.
- State transformations
  - Filtering, sorting, grouping, pagination are computed in `Home.tsx`. Keep them pure and predictable.
  - Use enums or string union types for stable comparisons (e.g., `Priority`).
- UI composition
  - Small, focused components that receive state and setters from parent (`Home.tsx`).
  - Batch actions on selected items are performed in `TodoList` using ids.
- Dark mode
  - Controlled by a boolean in `Header` toggling `document.documentElement.classList` (“class” strategy from Tailwind).

## 6. Do's and Don'ts
- ✅ Do
  - Keep storage keys, domain names, and types centralized and consistent.
  - Use immutable updates for state: `map`, `filter`, spread operators.
  - Guard JSON parsing and localStorage access with try/catch.
  - Co-locate component tests and add hooks tests for persistence logic.
  - Provide stable keys for list items (use `todo.id`, not array indices).
  - Reset pagination when filters/sort/group change (already implemented).
  - Prefer controlled inputs and `trim()` validation on user text.
- ❌ Don't
  - Don’t import domain types from page files; avoid `pages/Home` as a type source.
  - Don’t mix vocabulary for the same concept (e.g., “tags” vs “categories”). Use one term everywhere, including storage keys.
  - Don’t perform side effects outside hooks; keep localStorage sync inside custom hooks.
  - Don’t store credentials or sensitive data in localStorage for real applications.

## 7. Tools & Dependencies
- Core
  - React 18, React DOM 18
  - Vite 7 with `@vitejs/plugin-react-swc` (fast dev and build)
  - TypeScript 5
  - Tailwind CSS 3 + PostCSS + Autoprefixer
- Scripts
  - `npm run dev`: Start dev server
  - `npm run build`: Production build
  - `npm run preview`: Preview build locally
- Node version
  - Use Node 18+ (recommended for Vite 7).
- Recommended additions (testing)
  - `vitest`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`, `jsdom`.

## 8. Other Notes
- Security & privacy
  - Current auth is a demo-only local mechanism storing members and passwords in localStorage. This is not secure. If moving towards production, replace with a real authentication backend and never store raw passwords.
- Domain consistency
  - In `ManageLists`, storage key is `tagsList` whereas the rest of the app uses categories/`categoriesList`. Standardize to “categories” everywhere and migrate existing stored keys when possible.
- IDs and dates
  - `id` and `createdAt` use `Date.now()`. For testability, consider injecting a clock or using `vi.setSystemTime` in tests.
- Internationalization
  - UI strings are French. Centralize strings for maintainability and potential i18n.
- Extensibility
  - Consider moving filter/sort/group logic into pure utility functions (e.g., `src/domain/todos.ts`) for reuse and easier testing.
