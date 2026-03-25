export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: TransactionType;
  category: string;
  date: string;
}

// Action types for the useReducer in TransactionContext
export type TransactionAction =
  | { type: 'ADD'; payload: Transaction }
  | { type: 'DELETE'; payload: string }; // payload = transaction id
