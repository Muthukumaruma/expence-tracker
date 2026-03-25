import { createContext, useContext, useReducer, useEffect } from 'react';
import type { ReactNode, Dispatch } from 'react';
import type { Transaction, TransactionAction } from '../types';
import useLocalStorage from '../hooks/useLocalStorage';

// ─── Sample seed data ────────────────────────────────────────────────────────

const SAMPLE: Transaction[] = [
  { id: '1', description: 'Monthly Salary',    amount: 50000, type: 'income',  category: 'Salary',   date: '2026-03-01' },
  { id: '2', description: 'Grocery Shopping',  amount: 2500,  type: 'expense', category: 'Food',     date: '2026-03-10' },
  { id: '3', description: 'Electricity Bill',  amount: 1200,  type: 'expense', category: 'Bills',    date: '2026-03-15' },
  { id: '4', description: 'Freelance Project', amount: 15000, type: 'income',  category: 'Freelance',date: '2026-03-20' },
];

// ─── Reducer ─────────────────────────────────────────────────────────────────

/**
 * useReducer — pure function that maps (state, action) → nextState.
 * Preferred over useState for state with multiple sub-values or
 * state transitions that depend on the previous state.
 */
function transactionReducer(state: Transaction[], action: TransactionAction): Transaction[] {
  switch (action.type) {
    case 'ADD':
      return [action.payload, ...state]; // prepend so newest appears first
    case 'DELETE':
      return state.filter(t => t.id !== action.payload);
    default:
      return state;
  }
}

// ─── Context shape ────────────────────────────────────────────────────────────

interface TransactionContextValue {
  transactions: Transaction[];
  dispatch: Dispatch<TransactionAction>;
  dark: boolean;
  toggleDark: () => void;
}

/**
 * Context API — createContext
 * Provides a way to pass data through the component tree without
 * manually threading props at every level (prop drilling).
 */
const TransactionContext = createContext<TransactionContextValue | undefined>(undefined);

// ─── Provider ────────────────────────────────────────────────────────────────

export function TransactionProvider({ children }: { children: ReactNode }) {
  /**
   * useReducer with lazy initializer (3rd argument).
   * The initializer function runs once on mount — ideal for expensive
   * setup like reading from localStorage.
   */
  const [transactions, dispatch] = useReducer(
    transactionReducer,
    undefined,
    () => {
      try {
        const stored = localStorage.getItem('et_transactions');
        return stored ? (JSON.parse(stored) as Transaction[]) : SAMPLE;
      } catch {
        return SAMPLE;
      }
    }
  );

  /**
   * Custom Hook — useLocalStorage
   * Reusable hook that persists dark-mode preference across sessions.
   */
  const [dark, setDark] = useLocalStorage('et_dark', true);

  const toggleDark = () => setDark(d => !d);

  /**
   * useEffect — side effect
   * Syncs transactions to localStorage whenever the array changes.
   * The dependency array [transactions] ensures this only runs when needed.
   */
  useEffect(() => {
    localStorage.setItem('et_transactions', JSON.stringify(transactions));
  }, [transactions]);

  return (
    <TransactionContext.Provider value={{ transactions, dispatch, dark, toggleDark }}>
      {children}
    </TransactionContext.Provider>
  );
}

// ─── Custom hook — useTransactions ───────────────────────────────────────────

/**
 * Custom Hook — useTransactions
 * Wraps useContext to:
 *  1. Give consumers a clean, named API instead of raw context
 *  2. Throw a descriptive error if used outside the provider
 */
export function useTransactions(): TransactionContextValue {
  const ctx = useContext(TransactionContext);
  if (!ctx) throw new Error('useTransactions must be used within <TransactionProvider>');
  return ctx;
}
