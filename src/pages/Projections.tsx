import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Area,
  AreaChart,
} from 'recharts';
import { CalendarClock, TrendingUp, TrendingDown, Calendar } from 'lucide-react';
import { useFinance } from '@/contexts/FinanceContext';
import { formatCurrency, getMonthName, formatDate } from '@/lib/formatters';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export default function Projections() {
  const { state, getCategory } = useFinance();

  // Calculate future projection based on scheduled/pending transactions and recurring
  const projectionData = useMemo(() => {
    const currentDate = new Date();
    const months: Array<{
      name: string;
      month: number;
      year: number;
      income: number;
      expense: number;
      balance: number;
      projected: boolean;
    }> = [];

    // Get running balance
    let runningBalance = state.transactions
      .filter((t) => t.status === 'paid')
      .reduce((sum, t) => sum + (t.type === 'income' ? t.amount : -t.amount), 0);

    // Create 6 months of projection
    for (let i = 0; i < 6; i++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() + i, 1);
      const month = date.getMonth();
      const year = date.getFullYear();
      const isPast = i === 0;

      let monthIncome = 0;
      let monthExpense = 0;

      // Add actual transactions for current month
      if (isPast) {
        state.transactions.forEach((t) => {
          const tDate = new Date(t.date);
          if (tDate.getMonth() === month && tDate.getFullYear() === year) {
            if (t.type === 'income') {
              monthIncome += t.amount;
            } else {
              monthExpense += t.amount;
            }
          }
        });
      }

      // Add scheduled transactions
      state.transactions
        .filter((t) => t.status === 'scheduled')
        .forEach((t) => {
          const tDate = new Date(t.date);
          if (tDate.getMonth() === month && tDate.getFullYear() === year) {
            if (t.type === 'income') {
              monthIncome += t.amount;
            } else {
              monthExpense += t.amount;
            }
          }
        });

      // Add recurring transactions
      state.recurringTransactions
        .filter((r) => r.isActive)
        .forEach((r) => {
          if (r.frequency === 'monthly') {
            if (r.type === 'income') {
              monthIncome += r.amount;
            } else {
              monthExpense += r.amount;
            }
          }
        });
      
      // Add Debt payments (simplified: assuming full amount due on due date)
      state.debts
        .filter(d => d.status === 'pending')
        .forEach(d => {
             const dDate = new Date(d.dueDate);
             if (dDate.getMonth() === month && dDate.getFullYear() === year) {
                 monthExpense += d.remainingAmount; // Project paying off the debt
             }
        });

      runningBalance += monthIncome - monthExpense;

      months.push({
        name: getMonthName(month).substring(0, 3),
        month,
        year,
        income: monthIncome,
        expense: monthExpense,
        balance: runningBalance,
        projected: !isPast,
      });
    }

    return months;
  }, [state.transactions, state.recurringTransactions]);

  // Get upcoming transactions
  const upcomingTransactions = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return state.transactions
      .filter((t) => {
        const date = new Date(t.date);
        return (t.status === 'scheduled' || t.status === 'pending') && date >= today;
      })
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(0, 10);
  }, [state.transactions]);

  // Get upcoming recurring transactions
  const upcomingRecurring = useMemo(() => {
    const today = new Date();
    const currentDay = today.getDate();

    return state.recurringTransactions
      .filter((r) => r.isActive)
      .map((r) => ({
        ...r,
        daysUntilDue:
          r.dayOfMonth >= currentDay
            ? r.dayOfMonth - currentDay
            : new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate() -
              currentDay +
              r.dayOfMonth,
      }))
      .sort((a, b) => a.daysUntilDue - b.daysUntilDue);
  }, [state.recurringTransactions]);

  const futureBalance = projectionData[projectionData.length - 1]?.balance || 0;
  const totalProjectedIncome = projectionData.reduce((sum, m) => sum + m.income, 0);
  const totalProjectedExpense = projectionData.reduce((sum, m) => sum + m.expense, 0);

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold">Projeções Financeiras</h1>
          <p className="text-muted-foreground mt-1">
            Visualize sua projeção de saldo para os próximos meses
          </p>
        </motion.div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-xl bg-primary text-primary-foreground">
                    <CalendarClock className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Saldo Projetado (6 meses)</p>
                    <p className="text-2xl font-bold">{formatCurrency(futureBalance)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="bg-gradient-to-br from-income/10 to-income/5 border-income/20">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-xl bg-income text-income-foreground">
                    <TrendingUp className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Receitas Projetadas</p>
                    <p className="text-2xl font-bold text-income">
                      {formatCurrency(totalProjectedIncome)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="bg-gradient-to-br from-expense/10 to-expense/5 border-expense/20">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-xl bg-expense text-expense-foreground">
                    <TrendingDown className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Despesas Projetadas</p>
                    <p className="text-2xl font-bold text-expense">
                      {formatCurrency(totalProjectedExpense)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Projection Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Projeção de Saldo</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={projectionData}>
                  <defs>
                    <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                  />
                  <YAxis
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                    tickFormatter={(value) => `R$ ${(value / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    formatter={(value: number) => formatCurrency(value)}
                    contentStyle={{
                      backgroundColor: 'hsl(var(--card))',
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                  />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="balance"
                    name="Saldo"
                    stroke="hsl(var(--primary))"
                    fillOpacity={1}
                    fill="url(#colorBalance)"
                  />
                  <Line
                    type="monotone"
                    dataKey="income"
                    name="Receitas"
                    stroke="hsl(var(--income))"
                    strokeWidth={2}
                    dot={{ r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="expense"
                    name="Despesas"
                    stroke="hsl(var(--expense))"
                    strokeWidth={2}
                    dot={{ r: 4 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Upcoming Items */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Upcoming Transactions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Transações Agendadas</CardTitle>
            </CardHeader>
            <CardContent>
              {upcomingTransactions.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  Nenhuma transação agendada
                </p>
              ) : (
                <div className="space-y-3">
                  {upcomingTransactions.map((t) => {
                    const category = getCategory(t.categoryId);
                    return (
                      <div
                        key={t.id}
                        className="flex items-center gap-3 p-3 rounded-lg bg-muted/30"
                      >
                        <div
                          className={cn(
                            'w-8 h-8 rounded-full flex items-center justify-center',
                            t.type === 'income' ? 'bg-income/10' : 'bg-expense/10'
                          )}
                        >
                          {t.type === 'income' ? (
                            <TrendingUp className="w-4 h-4 text-income" />
                          ) : (
                            <TrendingDown className="w-4 h-4 text-expense" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{t.description}</p>
                          <p className="text-sm text-muted-foreground">
                            {formatDate(t.date)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p
                            className={cn(
                              'font-semibold',
                              t.type === 'income' ? 'text-income' : 'text-expense'
                            )}
                          >
                            {t.type === 'income' ? '+' : '-'} {formatCurrency(t.amount)}
                          </p>
                          <Badge variant="outline" className="text-xs">
                            {t.status === 'pending' ? 'Pendente' : 'Agendado'}
                          </Badge>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Upcoming Recurring */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Próximas Contas Fixas</CardTitle>
            </CardHeader>
            <CardContent>
              {upcomingRecurring.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  Nenhuma conta recorrente cadastrada
                </p>
              ) : (
                <div className="space-y-3">
                  {upcomingRecurring.map((r) => {
                    const category = getCategory(r.categoryId);
                    const isUrgent = r.daysUntilDue <= 3;
                    return (
                      <div
                        key={r.id}
                        className={cn(
                          'flex items-center gap-3 p-3 rounded-lg',
                          isUrgent ? 'bg-warning/10 border border-warning/20' : 'bg-muted/30'
                        )}
                      >
                        <div
                          className={cn(
                            'w-8 h-8 rounded-full flex items-center justify-center',
                            r.type === 'income' ? 'bg-income/10' : 'bg-expense/10'
                          )}
                        >
                          <Calendar
                            className={cn(
                              'w-4 h-4',
                              r.type === 'income' ? 'text-income' : 'text-expense'
                            )}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{r.description}</p>
                          <p className="text-sm text-muted-foreground">
                            Dia {r.dayOfMonth} •{' '}
                            {r.daysUntilDue === 0
                              ? 'Hoje!'
                              : `Em ${r.daysUntilDue} dias`}
                          </p>
                        </div>
                        <div className="text-right">
                          <p
                            className={cn(
                              'font-semibold',
                              r.type === 'income' ? 'text-income' : 'text-expense'
                            )}
                          >
                            {r.type === 'income' ? '+' : '-'} {formatCurrency(r.amount)}
                          </p>
                          {isUrgent && (
                            <Badge className="bg-warning text-warning-foreground text-xs">
                              Próximo
                            </Badge>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  );
}
