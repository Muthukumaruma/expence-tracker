import { memo, useCallback, Fragment } from 'react';
import { useTransactions } from '../context/TransactionContext';
import type { Transaction } from '../types';

const CATEGORY_ICONS: Record<string, string> = {
  Salary: '💼', Freelance: '💻', Investment: '📈', Gift: '🎁',
  Food: '🍔', Transport: '🚗', Shopping: '🛍️', Bills: '🧾',
  Health: '💊', Entertainment: '🎬', Other: '📦',
};

const fmt = (n: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(n);

// ─── TransactionItem ─────────────────────────────────────────────────────────
edwedewd
interface ItemProps extends Transaction {
  onDelete: (id: string, description: string) => void;
}

/**
 * TransactionItem — memoized child component
 *
 * Demonstrates: React.memo on a granular child component
 *
 * By memoizing each row, React only re-renders the rows whose data
 * actually changed. Without memo, every row re-renders whenever the
 * transactions array changes (e.g., after adding a new transaction).
 */
const TransactionItem = memo(function TransactionItem({
  id, description, category, date, type, amount, onDelete,
}: ItemProps) {
  return (
    <div className="flex items-center gap-3 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-700 rounded-xl px-4 py-3 shadow-sm">
      <span className="text-2xl">{CATEGORY_ICONS[category] ?? '📦'}</span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-800 dark:text-gray-100 truncate">{description}</p>
        <p className="text-xs text-gray-400 dark:text-gray-500">{category} · {date}</p>
      </div>
      <span
        className={`text-sm font-semibold ${
          type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'
        }`}
      >
        {type === 'income' ? '+' : '-'}{fmt(amount)}
      </span>
      <button
        onClick={() => onDelete(id, description)}
        className="text-gray-300 dark:text-gray-600 hover:text-red-400 dark:hover:text-red-400 transition-colors ml-1 text-lg leading-none"
        title="Delete"
      >
        ×
      </button>
    </div>
  );
});

// ─── TransactionList ──────────────────────────────────────────────────────────

interface ListProps {
  /** Called after a transaction is deleted — used to trigger the toast */
  onDeleted: (description: string) => void;
}

/**
 * TransactionList — memoized list component
 *
 * Demonstrates: React.memo, useCallback, Fragment, useContext (via custom hook)
 *
 * React.memo prevents re-render when the parent (AppContent) re-renders
 * for unrelated reasons (e.g., toast state changes).
 */
const TransactionList = memo(function TransactionList({ onDeleted }: ListProps) {
  const { transactions, dispatch } = useTransactions();

  /**
   * useCallback — memoized delete handler.
   * Passing a stable function reference to TransactionItem means memo'd
   * rows won't re-render just because their parent re-rendered.
   *
   * The dependency on `dispatch` is stable (never changes), and we receive
   * the description as a parameter instead of closing over `transactions`,
   * keeping the dependency list minimal.
   */
  const handleDelete = useCallback(
    (id: string, description: string) => {
      dispatch({ type: 'DELETE', payload: id });
      onDeleted(description);
    },
    [dispatch, onDeleted]
  );

  if (transactions.length === 0) {
    return (
      <div className="text-center py-12 text-gray-400 dark:text-gray-500">
        <p className="text-4xl mb-2">💸</p>
        <p className="text-sm">No transactions yet. Add one above!</p>
      </div>
    );
  }

  const sorted = [...transactions].sort((a, b) => b.date.localeCompare(a.date));

  return (
    /**
     * Fragment — groups multiple elements without adding an extra DOM node.
     * Equivalent to <></> shorthand, but named Fragment is clearer in JSX.
     */
    <Fragment>
      <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-3">
        Transaction History
      </h2>
      <div className="space-y-2">
        {sorted.map(t => (
          <TransactionItem key={t.id} {...t} onDelete={handleDelete} />
        ))}
      </div>
    </Fragment>
  );
});

export default TransactionList;
