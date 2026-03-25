# Expense Tracker

A full-featured expense tracking app built with **React 19 + TypeScript + Tailwind CSS v4**, intentionally designed to showcase every major React concept in a real-world context — ideal for interview discussion.

---

## Live Features

- Add and delete income / expense transactions
- Balance, total income, and total expenses summary
- Dark / Light mode toggle (persisted across sessions)
- All data persisted to `localStorage` (survives page refresh)
- Toast notification on add / delete (Portal-based)
- Fully typed with TypeScript

---

## Tech Stack

| Layer | Choice |
|---|---|
| UI Library | React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS v4 |
| Build Tool | Vite |

---

## React Features Demonstrated

Every feature below is annotated with `/** ... */` JSDoc comments in the source code explaining *what* it is and *why* it's used.

### Hooks

| Hook | File | Purpose |
|---|---|---|
| `useState` | `AddTransactionForm.tsx`, `App.tsx` | Local form state, toast visibility |
| `useReducer` | `TransactionContext.tsx` | Global transaction state with predictable transitions |
| `useContext` | `TransactionContext.tsx` (`useTransactions`) | Consume global state without prop drilling |
| `useEffect` | `TransactionContext.tsx`, `App.tsx`, `Toast.tsx` | localStorage sync, document title, auto-dismiss timer |
| `useMemo` | `BalanceSummary.tsx` | Memoize income/expense/balance computations |
| `useCallback` | `AddTransactionForm.tsx`, `TransactionList.tsx`, `App.tsx` | Stable function references for memoized children |
| `useRef` | `AddTransactionForm.tsx` | Auto-focus description field after form submit |

### Component Patterns

| Pattern | File | Purpose |
|---|---|---|
| `React.memo` | `BalanceSummary.tsx`, `TransactionList.tsx`, `TransactionItem` | Skip re-renders when props/context haven't changed |
| `forwardRef` | `Input.tsx` | Expose the inner `<input>` DOM node to parent components |
| `lazy` + `Suspense` | `App.tsx` | Code-split `TransactionList` — defer loading until needed |
| `Fragment` | `TransactionList.tsx` | Group siblings without extra DOM wrapper nodes |
| **Error Boundary** | `ErrorBoundary.tsx` | Catch render errors; show fallback UI (class component required) |
| **Portal** | `Toast.tsx` | Render toast into `document.body`, escaping overflow/z-index constraints |

### State Management

| Concept | Where |
|---|---|
| `useReducer` + `createContext` | `TransactionContext.tsx` — lightweight Redux-style global store |
| Custom Hook (`useTransactions`) | Wraps `useContext`; throws if used outside the provider |
| Custom Hook (`useLocalStorage`) | Generic hook for syncing any state with `localStorage` |
| Lazy initializer in `useReducer` | Hydrates state from `localStorage` on first mount only |

---

## Project Structure

```
src/
├── context/
│   └── TransactionContext.tsx  # createContext, useReducer, useEffect, custom hook
├── hooks/
│   └── useLocalStorage.ts      # Custom hook: useState (lazy init) + useEffect
├── components/
│   ├── ErrorBoundary.tsx       # Class component + getDerivedStateFromError
│   ├── Toast.tsx               # createPortal + useEffect cleanup
│   ├── Input.tsx               # forwardRef + displayName
│   ├── BalanceSummary.tsx      # React.memo + useMemo
│   ├── AddTransactionForm.tsx  # useRef + useCallback + forwardRef Input
│   └── TransactionList.tsx     # React.memo + Fragment + useCallback
├── App.tsx                     # lazy + Suspense + ErrorBoundary + Provider
├── types.ts                    # Shared TypeScript types + Action union type
└── index.css                   # Tailwind v4 + dark mode variant + animations
```

---

## Getting Started

```bash
npm install
npm run dev
```

---

## Key Architecture Decisions

### Why `useReducer` instead of `useState` for transactions?
Transactions have multiple action types (ADD, DELETE). `useReducer` centralises all state transitions in a single pure function, making the logic easier to test and reason about — the same pattern used by Redux.

### Why Context API instead of Zustand/Redux?
The app is small enough that Context + `useReducer` is sufficient. It avoids third-party dependencies while demonstrating the same unidirectional data flow pattern used by larger state managers.

### Why `React.memo` on individual `TransactionItem`?
When a new transaction is added, the `transactions` array changes, which would normally re-render *every* row. Memoizing each row means only the new row mounts; existing rows are skipped.

### Why a Portal for Toast?
Toast sits in `document.body`, completely outside the React component tree. This guarantees it's always rendered on top regardless of `overflow: hidden` or `z-index` stacking on any ancestor element.

### Why `forwardRef` on `Input`?
`AddTransactionForm` needs to programmatically focus the description field after submission (using `useRef`). `forwardRef` threads the ref through the component boundary to reach the real DOM node.

### Why `lazy` + `Suspense` for `TransactionList`?
Demonstrates bundle splitting. In a larger app, deferring heavy components (data tables, charts) reduces Time to Interactive. Here it also demonstrates the Suspense boundary pattern used for data fetching with frameworks like Next.js / TanStack Query.
