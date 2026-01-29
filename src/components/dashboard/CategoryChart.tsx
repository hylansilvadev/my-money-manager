import { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { useFinance } from '@/contexts/FinanceContext';
import { formatCurrency } from '@/lib/formatters';

interface CategoryChartProps {
  month?: number;
  year?: number;
}

export function CategoryChart({ month, year }: CategoryChartProps) {
  const { state } = useFinance();
  const currentDate = new Date();
  const targetMonth = month ?? currentDate.getMonth();
  const targetYear = year ?? currentDate.getFullYear();

  const data = useMemo(() => {
    const expenses = state.transactions.filter((t) => {
      const date = new Date(t.date);
      return (
        t.type === 'expense' &&
        date.getMonth() === targetMonth &&
        date.getFullYear() === targetYear
      );
    });

    const categoryTotals = expenses.reduce((acc, t) => {
      const category = state.categories.find((c) => c.id === t.categoryId);
      if (category) {
        acc[category.id] = (acc[category.id] || 0) + t.amount;
      }
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(categoryTotals)
      .map(([categoryId, amount]) => {
        const category = state.categories.find((c) => c.id === categoryId);
        return {
          name: category?.name || 'Outros',
          value: amount,
          color: category?.color || '#6b7280',
        };
      })
      .sort((a, b) => b.value - a.value)
      .slice(0, 8);
  }, [state.transactions, state.categories, targetMonth, targetYear]);

  if (data.length === 0) {
    return (
      <div className="h-[300px] flex items-center justify-center text-muted-foreground">
        <p>Nenhuma despesa registrada neste mês</p>
      </div>
    );
  }

  return (
    <div className="h-[300px]">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={100}
            paddingAngle={2}
            dataKey="value"
            label={({ name, percent }) =>
              `${name} (${(percent * 100).toFixed(0)}%)`
            }
            labelLine={false}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value: number) => formatCurrency(value)}
            contentStyle={{
              backgroundColor: 'hsl(var(--card))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '8px',
              boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
