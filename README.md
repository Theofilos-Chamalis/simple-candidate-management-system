# Candidate Management System

A production-quality candidate management system built with **Next.js 14**, **TypeScript**, **Tailwind CSS**, and **shadcn/ui-style UI primitives**.

## Quick Start

```bash
npm install
npm run dev      # Start dev server at http://localhost:3000
npm run lint     # Run Biome linter
npm run format   # Format the codebase with Biome
npm test         # Run all tests
npm run typecheck # Run TypeScript type checking
```

Open [http://localhost:3000/live-session](http://localhost:3000/live-session) to use the application.

---

## Architecture

The application follows a **clean layered architecture** with clear separation of concerns:

```
src/
├── domain/shared/errors.ts       # Domain error types (single source of truth)
├── models/candidate.ts           # Domain entity with business rules
├── contracts/candidate.ts        # Shared DTOs and type contracts
├── data/storage.ts               # Infrastructure — persistence layer
├── application/candidates/       # Application services — orchestration
├── app/api/                      # API layer — thin route handlers
│   ├── _shared/                  # Shared validation schemas & error handling
│   └── candidates/               # REST endpoints
├── ui/
│   ├── components/               # Reusable UI primitives (shadcn/ui style)
│   ├── candidate-management/     # Feature components
│   ├── hooks/                    # Custom React hooks
│   └── api/                      # Client-side API wrapper
└── app/live-session/             # Page — thin composition of components
```

### Layer Responsibilities

| Layer           | Responsibility                                  | Example                                                              |
| --------------- | ----------------------------------------------- | -------------------------------------------------------------------- |
| **Domain**      | Business rules, invariants, validation          | `Candidate.shortlist(reason)` throws if status is REJECTED           |
| **Application** | Orchestration, use-case coordination            | `makeDecision()` finds entity → calls domain method → saves          |
| **API**         | HTTP concerns, request parsing, error mapping   | Parse Zod schema → call service → map domain errors to HTTP codes    |
| **UI**          | Presentation, form validation, user interaction | react-hook-form + Zod for client validation; hooks for data fetching |

### Request Flow

```
Browser → API Route (thin controller)
       → Zod schema validation (400 if invalid)
       → Application Service (orchestration)
       → Domain Entity (enforces business rules)
       → Storage (persists state)
       → DTO response back to browser
```

---

## Business Rules Enforcement

The three required business rules are enforced at the **domain model level** — the single source of truth — and additionally mirrored in the UI for a better user experience:

| Rule                                  | Backend Enforcement                                                             | Frontend Enforcement                                                    |
| ------------------------------------- | ------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Cannot SHORTLIST a REJECTED candidate | `Candidate.shortlist()` throws `InvalidStatusTransitionError` → API returns 400 | Decision form is hidden for terminal-status candidates                  |
| Cannot REJECT a SHORTLISTED candidate | `Candidate.reject()` throws `InvalidStatusTransitionError` → API returns 400    | Decision form is hidden for terminal-status candidates                  |
| Reason ≥ 10 characters                | Zod schema validates on API, domain model validates internally                  | react-hook-form + Zod validates client-side with live character counter |

Additional validations added:

- **Candidate name required**: Validated at domain level + API Zod schema + client-side form
- **404 handling**: Non-existent candidate ID returns 404 (was previously crashing with null reference)

### Error Handling Strategy

Domain errors are typed (`DomainValidationError`, `InvalidStatusTransitionError`, `EntityNotFoundError`) and mapped to appropriate HTTP status codes in a centralized error handler:

| Error Type                     | HTTP Status |
| ------------------------------ | ----------- |
| `ZodError` (malformed input)   | 400         |
| `DomainValidationError`        | 400         |
| `InvalidStatusTransitionError` | 400         |
| `EntityNotFoundError`          | 404         |
| Unknown errors                 | 500         |

---

## Decisions & Rationale

### TypeScript Strictness

Enabled `strict: true` and `noImplicitAny: true` in tsconfig to catch type errors at compile time. The original codebase had `strict: false` which allowed unsafe patterns like `saveCandidate(candidate: any)` and non-null assertions (`candidate!.status`).

Status values and decision actions are also centralized as shared typed constants in the candidate contract rather than repeated as raw strings throughout the codebase. That gives the domain model, Zod schemas, UI, and tests a single source of truth for values like `NEW`, `SHORTLISTED`, `REJECTED`, `SHORTLIST`, and `REJECT`, which makes future workflow changes safer.

### Domain-Driven Design

Business rules live in the `Candidate` entity class — not in API routes or services. This ensures rules are enforced regardless of how the entity is accessed, and makes them easy to test in isolation (13 domain tests).

### Tailwind CSS + shadcn/ui

Replaced all inline `style={{}}` objects with Tailwind CSS utility classes. Built reusable components (Button, Input, Textarea, Card, Badge, Select, Label) following the shadcn/ui pattern — accessible, composable, and styled with Tailwind's design system.

### Biome for DX

The project uses **Biome** for formatting and general-purpose linting. It works well with this Next.js 14 + TypeScript setup and gives the project a single fast tool for code style and common code-quality checks.

Biome does not aim to reproduce every framework-specific rule from the Next.js ESLint ecosystem, so the project relies on a combination of Biome, TypeScript strictness, tests, and the Next production build for overall correctness.

### react-hook-form + Zod

Client-side forms use react-hook-form for state management and Zod schemas for validation. The client schemas mirror the server schemas, ensuring validation consistency. This gives users instant feedback before submitting.

### jotai for UI State

Used jotai for a lightweight notification system (success/error toasts). It's minimal, has no boilerplate, and avoids prop-drilling notification state through the component tree.

### In-Memory Storage

Storage remains in-memory per the challenge scope. The storage layer serializes/deserializes domain entities to plain objects, establishing a clear persistence boundary that could be swapped for a real database without changing domain or application logic.

Because this runs on Next.js route handlers, the in-memory store is kept on `globalThis` rather than as a module-local `Map`. That avoids a subtle bug where different API route modules can observe different in-memory instances in development, which can cause a newly created candidate to appear in one request flow (creation) but return `404 Not Found` when a decision (rejection/shortlisting) is submitted immediately afterward.

---

## Assumptions

1. **In-memory persistence is acceptable** — data resets on server restart. The storage layer is isolated behind a repository-like interface so it can be replaced with a database.
2. **Terminal status states** — once a candidate is SHORTLISTED or REJECTED, no further transitions are allowed (including re-applying the same status).
3. **Single reason** — only the most recent decision reason is stored on the candidate, not a history.
4. **Reason is stored and displayed** — the decision reason appears in the candidate card and detail panel after a decision is made.

---

## Testing Strategy

### Framework

**Vitest** with **React Testing Library** and **jsdom** environment. Chosen for fast startup, native TypeScript/ESM support, and seamless integration with Next.js.

### Test Layers

| Layer           | Test File                                         | Tests | What's Covered                                                                   |
| --------------- | ------------------------------------------------- | ----- | -------------------------------------------------------------------------------- |
| **Domain**      | `__tests__/domain/candidate.test.ts`              | 13    | Entity creation, shortlist/reject transitions, validation errors, reconstitution |
| **Application** | `__tests__/application/candidate-service.test.ts` | 10    | Service orchestration, CRUD operations, error propagation, 404 handling          |
| **API**         | `__tests__/api/candidates.test.ts`                | 4     | GET/POST endpoints, HTTP status codes, Zod validation                            |
| **API**         | `__tests__/api/decision.test.ts`                  | 8     | Decision endpoint, status transitions, 404, validation                           |
| **UI**          | `__tests__/ui/candidate-card.test.tsx`            | 3     | Rendering, click handling, reason display                                        |
| **UI**          | `__tests__/ui/candidate-board.test.tsx`           | 3     | List rendering, empty state, loading skeleton                                    |
| **UI**          | `__tests__/ui/create-candidate-form.test.tsx`     | 3     | Form rendering, validation, submission                                           |
| **UI**          | `__tests__/ui/decision-form.test.tsx`             | 7     | Form for NEW/terminal candidates, validation, char count, cancel                 |

**Total: 51 tests across 8 files, covering all 4 architectural layers.**

### What's Tested

- All 3 business rules (shortlist rejected, reject shortlisted, reason length)
- All API endpoints with correct HTTP status codes
- Input validation at both API and UI layers
- 404 handling for non-existent candidates
- Component rendering and user interactions
- Form validation and submission flows

### Running Tests

```bash
npm test              # Run all tests once
npm run test:watch    # Run tests in watch mode
npx vitest run src/__tests__/domain/   # Run only domain tests
```

---

## Available Scripts

| Script       | Command              | Description                                 |
| ------------ | -------------------- | ------------------------------------------- |
| Dev server   | `npm run dev`        | Start Next.js development server            |
| Build        | `npm run build`      | Production build                            |
| Start        | `npm run start`      | Start production server                     |
| Lint         | `npm run lint`       | Run Biome lint checks                       |
| Lint (fix)   | `npm run lint:fix`   | Run Biome and apply safe lint fixes         |
| Format       | `npm run format`     | Format files with Biome                     |
| Check        | `npm run check`      | Run Biome formatter + linter checks         |
| Check (fix)  | `npm run check:fix`  | Run Biome and apply safe fixes + formatting |
| Test         | `npm test`           | Run all tests with Vitest                   |
| Test (watch) | `npm run test:watch` | Run tests in watch mode                     |
| Type check   | `npm run typecheck`  | Run TypeScript compiler checks              |
