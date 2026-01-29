import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { useFinance } from '@/contexts/FinanceContext';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

interface RecentTransactionsProps {
  limit?: number;
}

export function RecentTransactions({ limit = 5 }: RecentTransactionsProps) {
  const { state, getCategory } = useFinance();

  const transactions = useMemo(() => {
    return [...state.transactions]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, limit);
  }, [state.transactions, limit]);

  if (transactions.length === 0) {
    return (
      <div className="py-8 text-center text-muted-foreground">
        <p>Nenhuma transação registrada</p>
        <p className="text-sm mt-1">Adicione sua primeira transação</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {transactions.map((transaction, index) => {
        const category = getCategory(transaction.categoryId);
        const isIncome = transaction.type === 'income';

        return (
          <motion.div
            key={transaction.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.2, delay: index * 0.05 }}
            className="flex items-center gap-4 p-4 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors"
          >
            <div
              className={cn(
                'w-10 h-10 rounded-full flex items-center justify-center',
                isIncome ? 'bg-income/10' : 'bg-expense/10'
              )}
            >
              {isIncome ? (
                <ArrowUpRight className="w-5 h-5 text-income" />
              ) : (
                <ArrowDownRight className="w-5 h-5 text-expense" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{transaction.description}</p>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>{formatDate(transaction.date)}</span>
                {category && (
                  <>
                    <span>•</span>
                    <span style={{ color: category.color }}>{category.name}</span>
                  </>
                )}
              </div>
            </div>
            <div className="text-right">
              <p
                className={cn(
                  'font-semibold',
                  isIncome ? 'text-income' : 'text-expense'
                )}
              >
                {isIncome ? '+' : '-'} {formatCurrency(transaction.amount)}
              </p>
              <Badge
                variant={
                  transaction.status === 'paid'
                    ? 'default'
                    : transaction.status === 'pending'
                    ? 'secondary'
                    : 'outline'
                }
                className="text-xs"
              >
                {transaction.status === 'paid'
                  ? 'Pago'
                  : transaction.status === 'pending'
                  ? 'Pendente'
                  : 'Agendado'}
              </Badge>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
