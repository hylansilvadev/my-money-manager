import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { useToast } from '@/hooks/use-toast';
import { api } from '@/lib/api';
import {
  Transaction,
  RecurringTransaction,
  CreditCard,
  BankAccount,
  Creditor,
  Debt,
  Category,
  DEFAULT_CATEGORIES,
} from '@/types/finance';

interface FinanceState {
  transactions: Transaction[];
  recurringTransactions: RecurringTransaction[];
  creditCards: CreditCard[];
  accounts: BankAccount[];
  creditors: Creditor[];
  debts: Debt[];
  categories: Category[];
}

type FinanceAction =
  | { type: 'SET_STATE'; payload: FinanceState }
  | { type: 'ADD_TRANSACTION'; payload: Transaction }
  | { type: 'UPDATE_TRANSACTION'; payload: Transaction }
  | { type: 'DELETE_TRANSACTION'; payload: string }
  | { type: 'ADD_RECURRING'; payload: RecurringTransaction }
  | { type: 'UPDATE_RECURRING'; payload: RecurringTransaction }
  | { type: 'DELETE_RECURRING'; payload: string }
  | { type: 'ADD_CARD'; payload: CreditCard }
  | { type: 'UPDATE_CARD'; payload: CreditCard }
  | { type: 'DELETE_CARD'; payload: string }
  | { type: 'ADD_ACCOUNT'; payload: BankAccount }
  | { type: 'UPDATE_ACCOUNT'; payload: BankAccount }
  | { type: 'DELETE_ACCOUNT'; payload: string }
  | { type: 'ADD_CREDITOR'; payload: Creditor }
  | { type: 'UPDATE_CREDITOR'; payload: Creditor }
  | { type: 'DELETE_CREDITOR'; payload: string }
  | { type: 'ADD_DEBT'; payload: Debt }
  | { type: 'UPDATE_DEBT'; payload: Debt }
  | { type: 'DELETE_DEBT'; payload: string }
  | { type: 'ADD_CATEGORY'; payload: Category }
  | { type: 'UPDATE_CATEGORY'; payload: Category }
  | { type: 'DELETE_CATEGORY'; payload: string };

const initialState: FinanceState = {
  transactions: [],
  recurringTransactions: [],
  creditCards: [],
  accounts: [],
  creditors: [],
  debts: [],
  categories: [],
};

function financeReducer(state: FinanceState, action: FinanceAction): FinanceState {
  switch (action.type) {
    case 'SET_STATE':
      return action.payload;
    case 'ADD_TRANSACTION':
      return { ...state, transactions: [action.payload, ...state.transactions] };
    case 'UPDATE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.map((t) =>
          t.id === action.payload.id ? action.payload : t
        ),
      };
    case 'DELETE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.filter((t) => t.id !== action.payload),
      };
    case 'ADD_RECURRING':
      return { ...state, recurringTransactions: [...state.recurringTransactions, action.payload] };
    case 'UPDATE_RECURRING':
      return {
        ...state,
        recurringTransactions: state.recurringTransactions.map((r) =>
          r.id === action.payload.id ? action.payload : r
        ),
      };
    case 'DELETE_RECURRING':
      return {
        ...state,
        recurringTransactions: state.recurringTransactions.filter((r) => r.id !== action.payload),
      };
    case 'ADD_CARD':
      return { ...state, creditCards: [...state.creditCards, action.payload] };
    case 'UPDATE_CARD':
      return {
        ...state,
        creditCards: state.creditCards.map((c) =>
          c.id === action.payload.id ? action.payload : c
        ),
      };
    case 'DELETE_CARD':
      return {
        ...state,
        creditCards: state.creditCards.filter((c) => c.id !== action.payload),
      };
    case 'ADD_ACCOUNT':
      return { ...state, accounts: [...state.accounts, action.payload] };
    case 'UPDATE_ACCOUNT':
      return {
        ...state,
        accounts: state.accounts.map((a) =>
          a.id === action.payload.id ? action.payload : a
        ),
      };
    case 'DELETE_ACCOUNT':
      return {
        ...state,
        accounts: state.accounts.filter((a) => a.id !== action.payload),
      };
    case 'ADD_CREDITOR':
      return { ...state, creditors: [...state.creditors, action.payload] };
    case 'UPDATE_CREDITOR':
      return {
        ...state,
        creditors: state.creditors.map((c) =>
          c.id === action.payload.id ? action.payload : c
        ),
      };
    case 'DELETE_CREDITOR':
      return {
        ...state,
        creditors: state.creditors.filter((c) => c.id !== action.payload),
      };
    case 'ADD_DEBT':
      return { ...state, debts: [...state.debts, action.payload] };
    case 'UPDATE_DEBT':
      return {
        ...state,
        debts: state.debts.map((d) =>
          d.id === action.payload.id ? action.payload : d
        ),
      };
    case 'DELETE_DEBT':
      return {
        ...state,
        debts: state.debts.filter((d) => d.id !== action.payload),
      };
    case 'ADD_CATEGORY':
      return { ...state, categories: [...state.categories, action.payload] };
    case 'UPDATE_CATEGORY':
      return {
        ...state,
        categories: state.categories.map((c) =>
          c.id === action.payload.id ? action.payload : c
        ),
      };
    case 'DELETE_CATEGORY':
      return {
        ...state,
        categories: state.categories.filter((c) => c.id !== action.payload),
      };
    default:
      return state;
  }
}

interface FinanceContextType {
  state: FinanceState;
  dispatch: React.Dispatch<FinanceAction>;
  addTransaction: (transaction: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateTransaction: (transaction: Transaction) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  addRecurring: (recurring: Omit<RecurringTransaction, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateRecurring: (recurring: RecurringTransaction) => Promise<void>;
  deleteRecurring: (id: string) => Promise<void>;
  addCard: (card: Omit<CreditCard, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateCard: (card: CreditCard) => Promise<void>;
  deleteCard: (id: string) => Promise<void>;
  addAccount: (account: Omit<BankAccount, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateAccount: (account: BankAccount) => Promise<void>;
  deleteAccount: (id: string) => Promise<void>;
  addCreditor: (creditor: Omit<Creditor, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateCreditor: (creditor: Creditor) => Promise<void>;
  deleteCreditor: (id: string) => Promise<void>;
  addDebt: (debt: Omit<Debt, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateDebt: (debt: Debt) => Promise<void>;
  deleteDebt: (id: string) => Promise<void>;
  addCategory: (category: Omit<Category, 'id'>) => Promise<void>;
  updateCategory: (category: Category) => Promise<void>;
  deleteCategory: (id: string) => Promise<void>;
  getCategory: (id: string) => Category | undefined;
  getCard: (id: string) => CreditCard | undefined;
  getAccount: (id: string) => BankAccount | undefined;
  getCreditor: (id: string) => Creditor | undefined;
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

export function FinanceProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(financeReducer, initialState);
  const { toast } = useToast();

  const fetchData = async () => {
    try {
      const [
        transactionsRes,
        recurringRes,
        accountsRes,
        cardsRes,
        creditorsRes,
        debtsRes,
        categoriesRes
      ] = await Promise.all([
        api.get('/transactions'),
        api.get('/recurring'),
        api.get('/accounts'),
        api.get('/credit-cards'),
        api.get('/creditors'),
        api.get('/debts'),
        api.get('/categories')
      ]);

      let categories = categoriesRes.data;
      if (categories.length === 0) {
        try {
          const createdCategories = await Promise.all(
            DEFAULT_CATEGORIES.map(cat => api.post('/categories', cat))
          );
          categories = createdCategories.map(res => res.data);
        } catch (err) {
          console.error('Failed to seed categories', err);
        }
      }

      dispatch({
        type: 'SET_STATE',
        payload: {
          transactions: transactionsRes.data,
          recurringTransactions: recurringRes.data,
          accounts: accountsRes.data,
          creditCards: cardsRes.data,
          creditors: creditorsRes.data,
          debts: debtsRes.data,
          categories: categories,
        }
      });
    } catch (error) {
      console.error('Failed to fetch data', error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const addTransaction = async (transaction: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const { data } = await api.post('/transactions', transaction);
      dispatch({ type: 'ADD_TRANSACTION', payload: data });
    } catch (error) { console.error(error); }
  };

  const updateTransaction = async (transaction: Transaction) => {
    try {
      const { id, createdAt, updatedAt, category, card, bankAccount, recurring, ...updateDto } = transaction;
      await api.patch(`/transactions/${id}`, updateDto);
      dispatch({ type: 'UPDATE_TRANSACTION', payload: transaction });
      toast({
        title: 'Sucesso',
        description: 'Transação atualizada com sucesso!',
      });
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Erro',
        description: 'Erro ao atualizar transação.',
      });
    }
  };

  const deleteTransaction = async (id: string) => {
    try {
      await api.delete(`/transactions/${id}`);
      dispatch({ type: 'DELETE_TRANSACTION', payload: id });
    } catch (error) { console.error(error); }
  };

  const addRecurring = async (recurring: Omit<RecurringTransaction, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const { data } = await api.post('/recurring', recurring);
      dispatch({ type: 'ADD_RECURRING', payload: data });
    } catch (error) { console.error(error); }
  };

  const updateRecurring = async (recurring: RecurringTransaction) => {
    try {
      const { id, createdAt, updatedAt, ...updateDto } = recurring;
      await api.patch(`/recurring/${recurring.id}`, updateDto);
      dispatch({ type: 'UPDATE_RECURRING', payload: recurring });
    } catch (error) { console.error(error); }
  };

  const deleteRecurring = async (id: string) => {
    try {
      await api.delete(`/recurring/${id}`);
      dispatch({ type: 'DELETE_RECURRING', payload: id });
    } catch (error) { console.error(error); }
  };

  const addCard = async (card: Omit<CreditCard, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const { data } = await api.post('/credit-cards', card);
      dispatch({ type: 'ADD_CARD', payload: data });
    } catch (error) { console.error(error); }
  };

  const updateCard = async (card: CreditCard) => {
    try {
      const { id, createdAt, updatedAt, ...updateDto } = card;
      await api.patch(`/credit-cards/${card.id}`, updateDto);
      dispatch({ type: 'UPDATE_CARD', payload: card });
    } catch (error) { console.error(error); }
  };

  const deleteCard = async (id: string) => {
    try {
      await api.delete(`/credit-cards/${id}`);
      dispatch({ type: 'DELETE_CARD', payload: id });
    } catch (error) { console.error(error); }
  };

  const addAccount = async (account: Omit<BankAccount, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const { data } = await api.post('/accounts', account);
      dispatch({ type: 'ADD_ACCOUNT', payload: data });
    } catch (error) { console.error(error); }
  };

  const updateAccount = async (account: BankAccount) => {
    try {
      const { id, createdAt, updatedAt, ...updateDto } = account;
      await api.patch(`/accounts/${account.id}`, updateDto);
      dispatch({ type: 'UPDATE_ACCOUNT', payload: account });
    } catch (error) { console.error(error); }
  };

  const deleteAccount = async (id: string) => {
    try {
      await api.delete(`/accounts/${id}`);
      dispatch({ type: 'DELETE_ACCOUNT', payload: id });
    } catch (error) { console.error(error); }
  };

  const addCreditor = async (creditor: Omit<Creditor, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const { data } = await api.post('/creditors', creditor);
      dispatch({ type: 'ADD_CREDITOR', payload: data });
    } catch (error) { console.error(error); }
  };

  const updateCreditor = async (creditor: Creditor) => {
    try {
      const { id, createdAt, updatedAt, ...updateDto } = creditor;
      await api.patch(`/creditors/${creditor.id}`, updateDto);
      dispatch({ type: 'UPDATE_CREDITOR', payload: creditor });
    } catch (error) { console.error(error); }
  };

  const deleteCreditor = async (id: string) => {
    try {
      await api.delete(`/creditors/${id}`);
      dispatch({ type: 'DELETE_CREDITOR', payload: id });
    } catch (error) { console.error(error); }
  };

  const addDebt = async (debt: Omit<Debt, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const { data } = await api.post('/debts', debt);
      dispatch({ type: 'ADD_DEBT', payload: data });
    } catch (error) { console.error(error); }
  };

  const updateDebt = async (debt: Debt) => {
    try {
      const { data } = await api.patch(`/debts/${debt.id}`, debt);
      dispatch({ type: 'UPDATE_DEBT', payload: data });
    } catch (error) { console.error(error); }
  };

  const deleteDebt = async (id: string) => {
    try {
      await api.delete(`/debts/${id}`);
      dispatch({ type: 'DELETE_DEBT', payload: id });
    } catch (error) { console.error(error); }
  };

  const addCategory = async (category: Omit<Category, 'id'>) => {
    try {
      const { data } = await api.post('/categories', category);
      dispatch({ type: 'ADD_CATEGORY', payload: data });
    } catch (error) { console.error(error); }
  };

  const updateCategory = async (category: Category) => {
    try {
      const { data } = await api.patch(`/categories/${category.id}`, category);
      dispatch({ type: 'UPDATE_CATEGORY', payload: data });
    } catch (error) { console.error(error); }
  };

  const deleteCategory = async (id: string) => {
    try {
      await api.delete(`/categories/${id}`);
      dispatch({ type: 'DELETE_CATEGORY', payload: id });
    } catch (error) { console.error(error); }
  };

  const getCategory = (id: string) => state.categories.find((c) => c.id === id);
  const getCard = (id: string) => state.creditCards.find((c) => c.id === id);
  const getAccount = (id: string) => state.accounts.find((a) => a.id === id);
  const getCreditor = (id: string) => state.creditors.find((c) => c.id === id);

  return (
    <FinanceContext.Provider
      value={{
        state,
        dispatch,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        addRecurring,
        updateRecurring,
        deleteRecurring,
        addCard,
        updateCard,
        deleteCard,
        addAccount,
        updateAccount,
        deleteAccount,
        addCreditor,
        updateCreditor,
        deleteCreditor,
        addDebt,
        updateDebt,
        deleteDebt,
        addCategory,
        updateCategory,
        deleteCategory,
        getCategory,
        getCard,
        getAccount,
        getCreditor,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
}


export function useFinance() {
  const context = useContext(FinanceContext);
  if (context === undefined) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return context;
}
