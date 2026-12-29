# Rules

How code is written here, for every agent and developer. Based on Cafe Portal's and Trail's rules. When two options work, pick the simpler one.

## Code
- KISS, YAGNI, Occam: the simplest clear solution that is correct and that a beginner can follow. Add an abstraction, wrapper, hook or dependency only when something needs it now. Repetition is fine when it reads better.
- One function, one job. Early returns instead of nested conditions. Never change an object you were given; return a new one.
- Source files stay under 120 lines, split by real responsibility. `components/ui/`, tests and SVG path data are exempt.
- JavaScript only: `.js` and `.jsx`, including shadcn files. No TypeScript, no JSDoc types. Use field names exactly as [ARCHITECTURE.md](ARCHITECTURE.md) gives them, and check all data from outside.
- Short comments only where they add a reason or warn of a trap.

## Structure
- Components are `PascalCase.jsx`, one per file, named by what they render. Hooks are named by what they do. Constants are SCREAMING_SNAKE_CASE.
- Layers flow down: pages → components and hooks → services → constants. Services have no React.
- API URLs live in `constants/API.js` and are called only from `services/`, using Cafe Portal's pattern: `axios({ url: API_URL.X.url, method: API_URL.X.type, data })`.
- Query keys, routes and storage keys come from `constants/`.
- Pages read top to bottom: state, queries, mutations, early returns for loading and error, values, one `return`.
- `shared/` imports nothing from `client/` or `server/`. Chess logic never appears in a component or a socket handler: they call `rules.js`.

## Contracts
- Data shapes, function signatures and socket events are defined in [ARCHITECTURE.md](ARCHITECTURE.md). An agent that needs a change asks the coordinator.
- Agents edit only the files they own in [TASKS.md](TASKS.md).

## UI
- Follow [DESIGN.md](DESIGN.md). shadcn/ui first, never a native `<select>`. Colours come from tokens, never raw values in components.
- Every screen handles loading, empty, waiting, error and disabled states, works by keyboard, and respects `prefers-reduced-motion`.

## Security
- Check every HTTP body and socket payload on the server. Parameterized SQL only. No database errors in responses.
- Never log passwords or tokens. Never commit `.env` files. Only `VITE_` values reach the browser.
- Migrations are new files in `migrations/`, run in Neon by the owner. Agents test on a throwaway local Postgres.

## Done means verified
- `lint`, `test` and `build` pass, and you have seen the result running.
- [TASKS.md](TASKS.md) and any affected doc match the code. Tick a box only after a real test.
