import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import { Building2, CreditCard, Wallet, TrendingDown, DollarSign } from 'lucide-react';
import { useFinance } from '@/contexts/FinanceContext';
import { formatCurrency } from '@/lib/formatters';
import { MainLayout } from '@/components/layout/MainLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table"
import { Badge } from '@/components/ui/badge';

export default function TotalDebts() {
  const { state } = useFinance();

  const data = useMemo(() => {
    // 1. Credit Card Debts (Sum of unpaid credit transactions)
    // We consider 'pending' and 'scheduled' credit transactions as debt.
    // Also, usually credit card expenses are accumulated debt until paid.
    // Simplifying: Sum of ALL credit transactions that are NOT 'paid'.
    const cardDebts = state.creditCards.map(card => {
        const amount = state.transactions
            .filter(t => t.cardId === card.id && t.paymentMethod === 'credit' && t.status !== 'paid')
            .reduce((sum, t) => sum + t.amount, 0);
        return {
            id: card.id,
            name: card.name,
            type: 'Credit Card',
            amount,
            icon: CreditCard,
            color: card.color
        };
    }).filter(d => d.amount > 0);

    // 2. Bank Account Overdrafts (Negative Balance)
    const accountDebts = state.accounts.map(account => {
        const transactions = state.transactions.filter(t => t.bankAccountId === account.id);
        const income = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
        const expense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
        const balance = account.initialBalance + income - expense;
        
        return {
            id: account.id,
            name: account.name,
            type: 'Bank Account',
            amount: balance < 0 ? Math.abs(balance) : 0,
            icon: Wallet,
            color: account.color
        };
    }).filter(d => d.amount > 0);

    // 3. Registered Creditors/Debts
    const otherDebts = state.debts.map(debt => {
        const creditor = state.creditors.find(c => c.id === debt.creditorId);
        return {
            id: debt.id,
            name: debt.description || creditor?.name || 'Dívida',
            type: 'Creditor',
            amount: debt.remainingAmount,
            icon: Building2,
            color: '#ef4444' // Red for debts
        };
    }).filter(d => d.amount > 0);

    const allDebts = [...cardDebts, ...accountDebts, ...otherDebts].sort((a, b) => b.amount - a.amount);
    const totalAmount = allDebts.reduce((sum, d) => sum + d.amount, 0);

    // Group by Source for Pie Chart
    const bySource = [
        { name: 'Cartões', value: cardDebts.reduce((sum, d) => sum + d.amount, 0), color: '#3b82f6' },
        { name: 'Contas (Cheque Especial)', value: accountDebts.reduce((sum, d) => sum + d.amount, 0), color: '#f59e0b' },
        { name: 'Credores/Empréstimos', value: otherDebts.reduce((sum, d) => sum + d.amount, 0), color: '#ef4444' },
    ].filter(d => d.value > 0);

    return { allDebts, totalAmount, bySource };
  }, [state.transactions, state.accounts, state.creditCards, state.debts, state.creditors]);

  return (
    <MainLayout>
      <div className="space-y-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-3xl font-bold">Análise de Dívidas</h1>
          <p className="text-muted-foreground mt-1">
            Visão detalhada de todas as suas pendências financeiras
          </p>
        </motion.div>

        {/* Total Summary Card */}
        <Card className="bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-900">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-red-600 dark:text-red-400">
                    Total de Dívidas 
                </CardTitle>
                <TrendingDown className="h-4 w-4 text-red-600 dark:text-red-400" />
            </CardHeader>
            <CardContent>
                <div className="text-3xl font-bold text-red-600 dark:text-red-400">
                    {formatCurrency(data.totalAmount)}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                    Soma de faturas em aberto, contas negativas e empréstimos
                </p>
            </CardContent>
        </Card>

        {/* Charts Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
                <CardHeader>
                    <CardTitle>Composição da Dívida</CardTitle>
                    <CardDescription>Distribuição por fonte de dívida</CardDescription>
                </CardHeader>
                <CardContent className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={data.bySource}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {data.bySource.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Pie>
                            <RechartsTooltip 
                                formatter={(value: number) => formatCurrency(value)}
                            />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Maiores Dívidas</CardTitle>
                    <CardDescription>Top 5 fontes de dívida no momento</CardDescription>
                </CardHeader>
                <CardContent className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data.allDebts.slice(0, 5)} layout="vertical" margin={{ left: 20 }}>
                            <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                            <XAxis type="number" hide />
                            <YAxis 
                                dataKey="name" 
                                type="category" 
                                width={100} 
                                tick={{ fontSize: 12 }} 
                            />
                            <RechartsTooltip 
                                cursor={{ fill: 'transparent' }}
                                formatter={(value: number) => formatCurrency(value)}
                                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                            />
                            <Bar dataKey="amount" radius={[0, 4, 4, 0]}>
                                {data.allDebts.slice(0, 5).map((entry, index) => (
                                    <Cell key={index} fill={entry.color || '#8884d8'} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </CardContent>
            </Card>
        </div>

        {/* Detailed Table */}
        <Card>
            <CardHeader>
                <CardTitle>Detalhamendo das Dívidas</CardTitle>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Fonte</TableHead>
                            <TableHead>Tipo</TableHead>
                            <TableHead className="text-right">Valor</TableHead>
                            <TableHead className="text-right">% do Total</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {data.allDebts.map((item) => (
                            <TableRow key={item.id}>
                                <TableCell className="font-medium flex items-center gap-2">
                                    <div 
                                        className="w-8 h-8 rounded-full flex items-center justify-center text-white" 
                                        style={{ backgroundColor: item.color || '#94a3b8' }}
                                    >
                                        <item.icon className="w-4 h-4" />
                                    </div>
                                    <span>{item.name}</span>
                                </TableCell>
                                <TableCell>
                                    <Badge variant="outline">{item.type}</Badge>
                                </TableCell>
                                <TableCell className="text-right font-bold text-red-600">
                                    {formatCurrency(item.amount)}
                                </TableCell>
                                <TableCell className="text-right text-muted-foreground">
                                    {data.totalAmount > 0 
                                        ? ((item.amount / data.totalAmount) * 100).toFixed(1) + '%' 
                                        : '0%'}
                                </TableCell>
                            </TableRow>
                        ))}
                         {data.allDebts.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={4} className="text-center h-24 text-muted-foreground">
                                    Nenhuma dívida registrada. Parabéns!
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}
