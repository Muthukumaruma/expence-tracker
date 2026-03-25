import { useState, useRef, useCallback } from 'react';
import type { TransactionType } from '../types';
import { useTransactions } from '../context/TransactionContext';
import Input from './Input';

const CATEGORIES = {
  income: ['Salary', 'Freelance', 'Investment', 'Gift', 'Other'],
  expense: ['Food', 'Transport', 'Shopping', 'Bills', 'Health', 'Entertainment', 'Other'],
};

interface Props {
  /** Called after a transaction is successfully added — used to trigger the toast */
  onAdded: (description: string) => void;
}

/**
 * AddTransactionForm
 *
 * Demonstrates: useState, useRef, useCallback, useContext (via custom hook),
 *               forwardRef (via <Input />), dispatch (useReducer pattern)
 */
export default function AddTransactionForm({ onAdded }: Props) {
  // useContext (via custom hook) — read dispatch from global state
  const { dispatch } = useTransactions();

  // useState — local form state; fine for simple isolated UI state
  const [type, setType]             = useState<TransactionType>('expense');
  const [description, setDescription] = useState('');
  const [amount, setAmount]         = useState('');
  const [category, setCategory]     = useState(CATEGORIES.expense[0]);
  const [date, setDate]             = useState(new Date().toISOString().split('T')[0]);

  /**
   * useRef — holds a stable reference to the description <input> DOM node.
   * Unlike useState, updating a ref does NOT trigger a re-render.
   * Used here to programmatically focus the field after form submission.
   */
  const descriptionRef = useRef<HTMLInputElement>(null);

  /**
   * useCallback — memoizes the submit handler so that child components
   * receiving it as a prop won't re-render just because the parent re-renders.
   * Dependencies listed so the memoized function always sees fresh values.
   */
  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!description.trim() || !amount || Number(amount) <= 0) return;

      // dispatch an ADD action — handled by the reducer in TransactionContext
      dispatch({
        type: 'ADD',
        payload: {
          id: crypto.randomUUID(),
          description: description.trim(),
          amount: Number(amount),
          type,
          category,
          date,
        },
      });

      onAdded(description.trim()); // notify parent to show toast

      // reset form
      setDescription('');
      setAmount('');
      setCategory(CATEGORIES[type][0]);

      // useRef in action: focus the description field after reset
      descriptionRef.current?.focus();
    },
    [description, amount, type, category, date, dispatch, onAdded]
  );

  // useCallback — memoized type toggle handler
  const handleTypeChange = useCallback((newType: TransactionType) => {
    setType(newType);
    setCategory(CATEGORIES[newType][0]);
  }, []);

  const selectClass =
    'border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2.5 text-sm ' +
    'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 ' +
    'focus:outline-none focus:ring-2 focus:ring-violet-400 w-full';

  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl p-5 shadow-sm mb-6">
      <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-4">Add Transaction</h2>

      {/* Type toggle */}
      <div className="flex rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 mb-4">
        {(['expense', 'income'] as TransactionType[]).map(t => (
          <button
            key={t}
            type="button"
            onClick={() => handleTypeChange(t)}
            className={`flex-1 py-2 text-sm font-medium capitalize transition-colors ${
              type === t
                ? t === 'expense'
                  ? 'bg-red-500 text-white'
                  : 'bg-emerald-500 text-white'
                : 'bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        {/*
          forwardRef Input — the ref is forwarded through the Input component
          to the actual <input> DOM node inside it.
        */}
        <Input
          ref={descriptionRef}
          type="text"
          placeholder="Description"
          value={description}
          onChange={e => setDescription(e.target.value)}
          required
        />

        <div className="grid grid-cols-2 gap-3">
          <Input
            type="number"
            placeholder="Amount (₹)"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            min="0.01"
            step="0.01"
            required
          />
          <select
            value={category}
            onChange={e => setCategory(e.target.value)}
            className={selectClass}
          >
            {CATEGORIES[type].map(cat => (
              <option key={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <Input
          type="date"
          value={date}
          onChange={e => setDate(e.target.value)}
        />

        <button
          type="submit"
          className="w-full bg-violet-600 hover:bg-violet-700 text-white font-medium py-2.5 rounded-xl transition-colors"
        >
          Add Transaction
        </button>
      </form>
    </div>
  );
}
