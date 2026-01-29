import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Scale,
  Plus,
  ArrowRight,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useFinance } from '@/contexts/FinanceContext';
import { formatCurrency, getMonthName } from '@/lib/formatters';
import { MainLayout } from '@/components/layout/MainLayout';
import { StatCard } from '@/components/dashboard/StatCard';
import { CategoryChart } from '@/components/dashboard/CategoryChart';
import { MonthlyChart } from '@/components/dashboard/MonthlyChart';
import { RecentTransactions } from '@/components/dashboard/RecentTransactions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function Dashboard() {
  const { state } = useFinance();
  const currentDate = new Date();
  const [selectedMonth] = useState(currentDate.getMonth());
  const [selectedYear] = useState(currentDate.getFullYear());

  const stats = useMemo(() => {
    const monthTransactions = state.transactions.filter((t) => {
      const date = new Date(t.date);
      return (
        date.getMonth() === selectedMonth && date.getFullYear() === selectedYear
      );
    });

    const income = monthTransactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const expense = monthTransactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const balance = income - expense;

    // Calculate total balance
    const totalIncome = state.transactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    const totalExpense = state.transactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    const totalBalance = totalIncome - totalExpense + state.accounts.reduce((acc, account) => acc + account.initialBalance, 0);

    // Calculate total debts
    const creditCardDebts = state.creditCards.reduce((total, card) => {
        // Calculate open invoice amount (simplified)
        const cardExpenses = state.transactions
           .filter(t => t.cardId === card.id && t.paymentMethod === 'credit')
           .reduce((sum, t) => sum + t.amount, 0);
        return total + cardExpenses;
    }, 0);

    // Calculate negative balances in accounts considering transactions
    const negativeAccountsDebt = state.accounts.reduce((totalDebt, account) => {
      const accountTransactions = state.transactions.filter(t => t.bankAccountId === account.id);
      const accountIncome = accountTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
      const accountExpense = accountTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
      
      const currentBalance = account.initialBalance + accountIncome - accountExpense;
      
      return currentBalance < 0 ? totalDebt + Math.abs(currentBalance) : totalDebt;
    }, 0);
        
    const otherDebts = state.debts.reduce((sum, d) => sum + d.remainingAmount, 0);

    const totalDebts = creditCardDebts + otherDebts + negativeAccountsDebt;

    return { income, expense, balance, totalBalance, totalDebts };
  }, [state.transactions, state.accounts, state.creditCards, state.debts, selectedMonth, selectedYear]);
  
  return (
    <MainLayout>
      <div className="space-y-8">
        {/* Header */}
        <motion.div
  initial={{ opacity: 0, y: -20 }}
  animate={{ opacity: 1, y: 0 }}
  className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
>
  <div>
    <h1 className="text-3xl font-bold">Dashboard</h1>
    <p className="text-muted-foreground mt-1">
      Visão geral de {getMonthName(selectedMonth)} de {selectedYear}
    </p>
  </div>
  <Link to="/transactions">
    <Button className="gap-2">
      <Plus className="w-4 h-4" />
      Nova Transação
    </Button>
  </Link>
</motion.div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Saldo Atual"
            value={formatCurrency(stats.totalBalance)}
            subtitle="Total acumulado"
            icon={Wallet}
            variant="balance"
          />
           <StatCard // REPLACED INCOME WITH DEBTS for visibility, or add as 5th card? Let's add as 5th or replace balance? No.
            title="Dívidas Totais"
            value={formatCurrency(stats.totalDebts)}
            subtitle="Cartões + Empréstimos"
            icon={TrendingDown}
            variant="expense" 
          />
          <StatCard
            title="Entradas do Mês"
            value={formatCurrency(stats.income)}
            subtitle={`${getMonthName(selectedMonth)}`}
            icon={TrendingUp}
            variant="income"
          />
          <StatCard
            title="Saídas do Mês"
            value={formatCurrency(stats.expense)}
            subtitle={`${getMonthName(selectedMonth)}`}
            icon={TrendingDown}
            variant="expense"
          />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Gastos por Categoria</CardTitle>
            </CardHeader>
            <CardContent>
              <CategoryChart month={selectedMonth} year={selectedYear} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Evolução Mensal</CardTitle>
            </CardHeader>
            <CardContent>
              <MonthlyChart />
            </CardContent>
          </Card>
        </div>

        {/* Recent Transactions */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Últimas Transações</CardTitle>
            <Link to="/transactions">
              <Button variant="ghost" size="sm" className="gap-2">
                Ver todas
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <RecentTransactions limit={5} />
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
