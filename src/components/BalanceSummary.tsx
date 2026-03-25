import { memo, useMemo } from 'react';
import { useTransactions } from '../context/TransactionContext';

/**
 * BalanceSummary — memoized component
 *
 * Demonstrates: React.memo, useMemo, useContext (via custom hook)
 *
 * React.memo: wraps the component so React skips re-rendering it
 * when the parent re-renders but this component's props haven't changed.
 * Since BalanceSummary has no props (reads from context), it only
 * re-renders when the context value changes.
 */
const BalanceSummary = memo(function BalanceSummary() {
  const { transactions } = useTransactions();

  /**
   * useMemo: memoizes the result of an expensive calculation.
   * income/expenses/balance are only recomputed when `transactions` changes.
   * Without useMemo, these reduce() calls would run on every render.
   */
  const { income, expenses, balance } = useMemo(() => {
    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const expenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    return { income, expenses, balance: income - expenses };
  }, [transactions]); // dependency: recalculate only when transactions change

  const fmt = (n: number) =>
    new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(n);

  return (
    <div className="space-y-4 mb-6">
      {/* Total balance card */}
      <div className="bg-gradient-to-r from-violet-600 to-indigo-600 rounded-2xl p-6 text-white text-center shadow-lg">
        <p className="text-sm font-medium opacity-80 uppercase tracking-wider">Total Balance</p>
        <p className="text-4xl font-bold mt-1">{fmt(balance)}</p>
      </div>

      {/* Income / Expense cards */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-emerald-500 text-lg">↑</span>
            <p className="text-sm text-emerald-700 dark:text-emerald-400 font-medium">Income</p>
          </div>
          <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{fmt(income)}</p>
        </div>
        <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-red-500 text-lg">↓</span>
            <p className="text-sm text-red-700 dark:text-red-400 font-medium">Expenses</p>
          </div>
          <p className="text-xl font-bold text-red-600 dark:text-red-400">{fmt(expenses)}</p>
        </div>
      </div>
    </div>
  );
});

export default BalanceSummary;
