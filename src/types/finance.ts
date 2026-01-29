import { TransactionType } from '../enums/transaction-type.enum';
import { TransactionStatus } from '../enums/transaction-status.enum';
import { PaymentMethod } from '../enums/payment-method.enum';
import { RecurrenceFrequency } from '../enums/recurrence-frequency.enum';
import { AccountType } from '../enums/account-type.enum';
import { DebtStatus } from '../enums/debt-status.enum';
import { CardBrand } from '../enums/card-brand.enum';
import { CategoryType } from '../enums/category-type.enum';

import { CardInvoiceStatus } from '../enums/card-invoice-status.enum';

export type { TransactionType, TransactionStatus, PaymentMethod, RecurrenceFrequency, AccountType, DebtStatus, CardBrand, CategoryType, CardInvoiceStatus };

export interface BankAccount {
  id: string;
  name: string;
  type: AccountType;
  initialBalance: number;
  color: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
export interface Creditor {
  id: string;
  name: string;
  description?: string;
  phone?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Debt {
  id: string;
  creditorId: string;
  description: string;
  totalAmount: number;
  remainingAmount: number;
  dueDate: string; // Vencimento (principal ou próxima parcela)
  status: DebtStatus;
  createdAt: string;
  updatedAt: string;
}
export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
  type: CategoryType;
  isDefault: boolean;
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  date: string;
  type: TransactionType;
  categoryId: string;
  paymentMethod: PaymentMethod;
  status: TransactionStatus;
  cardId?: string;
  bankAccountId?: string;
  isRecurring?: boolean;
  recurringId?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RecurringTransaction {
  id: string;
  description: string;
  amount: number;
  type: TransactionType;
  categoryId: string;
  paymentMethod: PaymentMethod;
  frequency: RecurrenceFrequency;
  dayOfMonth: number;
  startDate: string;
  endDate?: string;
  isActive: boolean;
  bankAccountId?: string;
  cardId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreditCard {
  id: string;
  name: string;
  lastDigits: string;
  limit: number;
  closingDay: number;
  dueDay: number;
  color: string;
  brand: CardBrand;
  isActive: boolean;
  bankAccountId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CardInvoice {
  cardId: string;
  month: number;
  year: number;
  total: number;
  status: CardInvoiceStatus;
  dueDate: string;
  transactions: Transaction[];
}

export interface MonthlyBalance {
  month: number;
  year: number;
  income: number;
  expense: number;
  balance: number;
}

export const DEFAULT_CATEGORIES: Omit<Category, 'id'>[] = [
  { name: 'Alimentação', icon: 'Utensils', color: '#f97316', type: CategoryType.EXPENSE, isDefault: true },
  { name: 'Transporte', icon: 'Car', color: '#3b82f6', type: CategoryType.EXPENSE, isDefault: true },
  { name: 'Moradia', icon: 'Home', color: '#8b5cf6', type: CategoryType.EXPENSE, isDefault: true },
  { name: 'Saúde', icon: 'Heart', color: '#ef4444', type: CategoryType.EXPENSE, isDefault: true },
  { name: 'Educação', icon: 'GraduationCap', color: '#06b6d4', type: CategoryType.EXPENSE, isDefault: true },
  { name: 'Lazer', icon: 'Gamepad2', color: '#ec4899', type: CategoryType.EXPENSE, isDefault: true },
  { name: 'Vestuário', icon: 'Shirt', color: '#f59e0b', type: CategoryType.EXPENSE, isDefault: true },
  { name: 'Serviços', icon: 'Wrench', color: '#64748b', type: CategoryType.EXPENSE, isDefault: true },
  { name: 'Assinaturas', icon: 'CreditCard', color: '#a855f7', type: CategoryType.EXPENSE, isDefault: true },
  { name: 'Outros Gastos', icon: 'MoreHorizontal', color: '#6b7280', type: CategoryType.EXPENSE, isDefault: true },
  { name: 'Salário', icon: 'Wallet', color: '#10b981', type: CategoryType.INCOME, isDefault: true },
  { name: 'Freelance', icon: 'Laptop', color: '#14b8a6', type: CategoryType.INCOME, isDefault: true },
  { name: 'Investimentos', icon: 'TrendingUp', color: '#22c55e', type: CategoryType.INCOME, isDefault: true },
  { name: 'Presente', icon: 'Gift', color: '#f472b6', type: CategoryType.INCOME, isDefault: true },
  { name: 'Outras Receitas', icon: 'Plus', color: '#84cc16', type: CategoryType.INCOME, isDefault: true },
];

export const PAYMENT_METHODS: { value: PaymentMethod; label: string }[] = [
  { value: PaymentMethod.CASH, label: 'Dinheiro' },
  { value: PaymentMethod.DEBIT, label: 'Débito' },
  { value: PaymentMethod.CREDIT, label: 'Crédito' },
  { value: PaymentMethod.PIX, label: 'PIX' },
  { value: PaymentMethod.TRANSFER, label: 'Transferência' },
];

export const TRANSACTION_STATUS: { value: TransactionStatus; label: string }[] = [
  { value: TransactionStatus.PAID, label: 'Pago' },
  { value: TransactionStatus.PENDING, label: 'Pendente' },
  { value: TransactionStatus.SCHEDULED, label: 'Agendado' },
];

export const RECURRENCE_FREQUENCIES: { value: RecurrenceFrequency; label: string }[] = [
  { value: RecurrenceFrequency.WEEKLY, label: 'Semanal' },
  { value: RecurrenceFrequency.MONTHLY, label: 'Mensal' },
  { value: RecurrenceFrequency.YEARLY, label: 'Anual' },
];

export const CARD_BRANDS: { value: CardBrand; label: string }[] = [
  { value: CardBrand.VISA, label: 'Visa' },
  { value: CardBrand.MASTERCARD, label: 'Mastercard' },
  { value: CardBrand.ELO, label: 'Elo' },
  { value: CardBrand.AMEX, label: 'American Express' },
  { value: CardBrand.OTHER, label: 'Outro' },
];
