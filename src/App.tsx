import { lazy, Suspense, useState, useEffect, useCallback } from 'react';
import { TransactionProvider, useTransactions } from './context/TransactionContext';
import AddTransactionForm from './components/AddTransactionForm';
import BalanceSummary from './components/BalanceSummary';
import ErrorBoundary from './components/ErrorBoundary';
import Toast from './components/Toast';
import './index.css';

/**
 * lazy — code splitting / dynamic import
 *
 * Demonstrates: React.lazy, Suspense
 *
 * TransactionList is loaded only when this module is first rendered,
 * not at app startup. This shrinks the initial JS bundle, improving
 * load performance — especially important for larger components.
 */
const TransactionList = lazy(() => import('./components/TransactionList'));

// ─── AppContent ───────────────────────────────────────────────────────────────

/**
 * AppContent — inner shell that consumes context.
 *
 * Must live INSIDE <TransactionProvider> so it can call useTransactions().
 * Separated from App to keep the provider wrapping clean.
 *
 * Demonstrates: useState, useEffect, useCallback, lazy+Suspense, Portal (Toast)
 */
function AppContent() {
  // useContext (via custom hook) — reads dark mode state from context
  const { dark, toggleDark } = useTransactions();

  // useState — local UI state for toast; doesn't belong in global context
  const [toast, setToast] = useState<string | null>(null);

  /**
   * useEffect — document title side-effect.
   * Runs after every render where `dark` has changed.
   * This is a classic example of syncing React state with a browser API.
   */
  useEffect(() => {
    document.title = dark ? '🌙 Expense Tracker' : '☀️ Expense Tracker';
  }, [dark]);

  /**
   * useCallback — stable toast callbacks.
   * Passed as props to children; memoizing them prevents unnecessary
   * re-renders of memoized child components.
   */
  const handleAdded = useCallback((desc: string) => {
    setToast(`✅ "${desc}" added`);
  }, []);

  const handleDeleted = useCallback((desc: string) => {
    setToast(`🗑️ "${desc}" removed`);
  }, []);

  const clearToast = useCallback(() => setToast(null), []);

  return (
    <div className={dark ? 'dark' : ''}>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 transition-colors duration-300">
        <div className="max-w-md mx-auto px-4 py-6">

          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Expense Tracker</h1>
              <p className="text-sm text-gray-500 dark:text-gray-400">Track your income & spending</p>
            </div>
            <button
              onClick={toggleDark}
              className="mt-1 w-10 h-10 flex items-center justify-center rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {dark ? '☀️' : '🌙'}
            </button>
          </div>

          {/* useMemo + useContext inside */}
          <BalanceSummary />

          {/* useState + useRef + useCallback + forwardRef inside */}
          <AddTransactionForm onAdded={handleAdded} />

          {/*
            Suspense — shows a fallback UI while the lazy component loads.
            In development it loads instantly; in production the chunk is
            fetched over the network before rendering.
          */}
          <Suspense
            fallback={
              <div className="text-center py-8 text-sm text-gray-400 dark:text-gray-500">
                Loading transactions…
              </div>
            }
          >
            {/* React.memo + Fragment + useCallback inside */}
            <TransactionList onDeleted={handleDeleted} />
          </Suspense>

        </div>
      </div>

      {/* Portal — renders into document.body, outside this component's DOM subtree */}
      {toast && <Toast message={toast} onClose={clearToast} />}
    </div>
  );
}

// ─── App (root) ───────────────────────────────────────────────────────────────

/**
 * App — root component
 *
 * Demonstrates: Context Provider setup, Error Boundary wrapping
 *
 * Composition order matters:
 *  ErrorBoundary → catches any render error in the whole tree
 *  TransactionProvider → supplies context to all descendants
 *  AppContent → consumes the context
 */
function App() {
  return (
    <ErrorBoundary>
      <TransactionProvider>
        <AppContent />
      </TransactionProvider>
    </ErrorBoundary>
  );
}

export default App;
