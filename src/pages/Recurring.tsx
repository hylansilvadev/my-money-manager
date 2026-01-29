import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import {
  Plus,
  Pencil,
  Trash2,
  MoreVertical,
  RepeatIcon,
  Calendar,
} from 'lucide-react';
import { useFinance } from '@/contexts/FinanceContext';
import {
  RecurringTransaction,
  PAYMENT_METHODS,
  RECURRENCE_FREQUENCIES,
} from '@/types/finance';
import { formatCurrency } from '@/lib/formatters';
import { MainLayout } from '@/components/layout/MainLayout';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const recurringSchema = z.object({
  description: z.string().min(1, 'Descrição é obrigatória').max(100),
  amount: z.number().min(0.01, 'Valor deve ser maior que zero'),
  type: z.enum(['income', 'expense']),
  categoryId: z.string().min(1, 'Categoria é obrigatória'),
  paymentMethod: z.enum(['cash', 'debit', 'credit', 'pix', 'transfer']),
  frequency: z.enum(['weekly', 'monthly', 'yearly']),
  dayOfMonth: z.number().min(1).max(31),
  startDate: z.string(),
  isActive: z.boolean(),
});

type RecurringFormData = z.infer<typeof recurringSchema>;

export default function Recurring() {
  const { state, addRecurring, updateRecurring, deleteRecurring, getCategory } = useFinance();
  const [formOpen, setFormOpen] = useState(false);
  const [editingRecurring, setEditingRecurring] = useState<RecurringTransaction | undefined>();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [type, setType] = useState<'income' | 'expense'>('expense');

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<RecurringFormData>({
    resolver: zodResolver(recurringSchema),
    defaultValues: {
      type: 'expense',
      paymentMethod: 'pix',
      frequency: 'monthly',
      dayOfMonth: 1,
      startDate: new Date().toISOString().split('T')[0],
      isActive: true,
    },
  });

  const filteredCategories = state.categories.filter(
    (c) => c.type === type || c.type === 'both'
  );

  const handleEdit = (recurring: RecurringTransaction) => {
    setEditingRecurring(recurring);
    setType(recurring.type);
    setValue('description', recurring.description);
    setValue('amount', recurring.amount);
    setValue('type', recurring.type);
    setValue('categoryId', recurring.categoryId);
    setValue('paymentMethod', recurring.paymentMethod);
    setValue('frequency', recurring.frequency);
    setValue('dayOfMonth', recurring.dayOfMonth);
    setValue('startDate', recurring.startDate);
    setValue('isActive', recurring.isActive);
    setFormOpen(true);
  };

  const handleClose = () => {
    setFormOpen(false);
    setEditingRecurring(undefined);
    reset();
  };

  const onSubmit = (data: RecurringFormData) => {
    const recurringData = {
      description: data.description,
      amount: data.amount,
      type,
      categoryId: data.categoryId,
      paymentMethod: data.paymentMethod,
      frequency: data.frequency,
      dayOfMonth: data.dayOfMonth,
      startDate: data.startDate,
      isActive: data.isActive,
    };

    if (editingRecurring) {
      updateRecurring({ ...editingRecurring, ...recurringData });
    } else {
      addRecurring(recurringData);
    }

    handleClose();
  };

  const handleDelete = () => {
    if (deleteId) {
      deleteRecurring(deleteId);
      setDeleteId(null);
    }
  };

  const handleToggleActive = (recurring: RecurringTransaction) => {
    updateRecurring({ ...recurring, isActive: !recurring.isActive });
  };

  const frequencyLabels: Record<string, string> = {
    weekly: 'Semanal',
    monthly: 'Mensal',
    yearly: 'Anual',
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
        >
          <div>
            <h1 className="text-3xl font-bold">Transações Recorrentes</h1>
            <p className="text-muted-foreground mt-1">
              Gerencie suas contas fixas e receitas recorrentes
            </p>
          </div>
          <Button onClick={() => setFormOpen(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            Nova Recorrência
          </Button>
        </motion.div>

        {/* List */}
        {state.recurringTransactions.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              <RepeatIcon className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>Nenhuma transação recorrente cadastrada</p>
              <p className="text-sm mt-1">
                Adicione contas fixas como aluguel, luz, internet...
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {state.recurringTransactions.map((recurring, index) => {
              const category = getCategory(recurring.categoryId);
              const isIncome = recurring.type === 'income';

              return (
                <motion.div
                  key={recurring.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.2, delay: index * 0.05 }}
                >
                  <Card
                    className={cn(
                      'transition-all',
                      !recurring.isActive && 'opacity-60'
                    )}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div
                            className={cn(
                              'w-10 h-10 rounded-full flex items-center justify-center',
                              isIncome ? 'bg-income/10' : 'bg-expense/10'
                            )}
                          >
                            <RepeatIcon
                              className={cn(
                                'w-5 h-5',
                                isIncome ? 'text-income' : 'text-expense'
                              )}
                            />
                          </div>
                          <div>
                            <CardTitle className="text-base">
                              {recurring.description}
                            </CardTitle>
                            {category && (
                              <p
                                className="text-sm"
                                style={{ color: category.color }}
                              >
                                {category.name}
                              </p>
                            )}
                          </div>
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEdit(recurring)}>
                              <Pencil className="w-4 h-4 mr-2" />
                              Editar
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              className="text-destructive"
                              onClick={() => setDeleteId(recurring.id)}
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Excluir
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground text-sm">Valor</span>
                        <span
                          className={cn(
                            'font-semibold',
                            isIncome ? 'text-income' : 'text-expense'
                          )}
                        >
                          {isIncome ? '+' : '-'} {formatCurrency(recurring.amount)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground text-sm">
                          Frequência
                        </span>
                        <Badge variant="outline">
                          {frequencyLabels[recurring.frequency]}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground text-sm">Dia</span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          {recurring.dayOfMonth}
                        </span>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t">
                        <span className="text-muted-foreground text-sm">Ativo</span>
                        <Switch
                          checked={recurring.isActive}
                          onCheckedChange={() => handleToggleActive(recurring)}
                        />
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Form Modal */}
        <Dialog open={formOpen} onOpenChange={handleClose}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {editingRecurring ? 'Editar Recorrência' : 'Nova Recorrência'}
              </DialogTitle>
            </DialogHeader>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Type Toggle */}
              <div className="flex gap-2 p-1 bg-muted rounded-lg">
                <button
                  type="button"
                  onClick={() => {
                    setType('expense');
                    setValue('type', 'expense');
                    setValue('categoryId', '');
                  }}
                  className={cn(
                    'flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all',
                    type === 'expense'
                      ? 'bg-expense text-expense-foreground shadow'
                      : 'hover:bg-muted-foreground/10'
                  )}
                >
                  Despesa
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setType('income');
                    setValue('type', 'income');
                    setValue('categoryId', '');
                  }}
                  className={cn(
                    'flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all',
                    type === 'income'
                      ? 'bg-income text-income-foreground shadow'
                      : 'hover:bg-muted-foreground/10'
                  )}
                >
                  Receita
                </button>
              </div>

              {/* Description */}
              <div className="space-y-2">
                <Label htmlFor="description">Descrição</Label>
                <Input
                  id="description"
                  placeholder="Ex: Aluguel, Internet, Salário..."
                  {...register('description')}
                />
                {errors.description && (
                  <p className="text-sm text-destructive">
                    {errors.description.message}
                  </p>
                )}
              </div>

              {/* Amount */}
              <div className="space-y-2">
                <Label htmlFor="amount">Valor (R$)</Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0,00"
                  {...register('amount', { valueAsNumber: true })}
                />
                {errors.amount && (
                  <p className="text-sm text-destructive">{errors.amount.message}</p>
                )}
              </div>

              {/* Category */}
              <div className="space-y-2">
                <Label>Categoria</Label>
                <Select onValueChange={(value) => setValue('categoryId', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione uma categoria" />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredCategories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        <div className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: cat.color }}
                          />
                          {cat.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.categoryId && (
                  <p className="text-sm text-destructive">
                    {errors.categoryId.message}
                  </p>
                )}
              </div>

              {/* Frequency */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Frequência</Label>
                  <Select
                    defaultValue="monthly"
                    onValueChange={(value) => setValue('frequency', value as any)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {RECURRENCE_FREQUENCIES.map((freq) => (
                        <SelectItem key={freq.value} value={freq.value}>
                          {freq.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dayOfMonth">Dia do Mês</Label>
                  <Input
                    id="dayOfMonth"
                    type="number"
                    min="1"
                    max="31"
                    {...register('dayOfMonth', { valueAsNumber: true })}
                  />
                </div>
              </div>

              {/* Payment Method */}
              <div className="space-y-2">
                <Label>Forma de Pagamento</Label>
                <Select
                  defaultValue="pix"
                  onValueChange={(value) => setValue('paymentMethod', value as any)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PAYMENT_METHODS.map((method) => (
                      <SelectItem key={method.value} value={method.value}>
                        {method.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClose}
                  className="flex-1"
                >
                  Cancelar
                </Button>
                <Button type="submit" className="flex-1">
                  {editingRecurring ? 'Salvar' : 'Adicionar'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation */}
        <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Excluir Recorrência</AlertDialogTitle>
              <AlertDialogDescription>
                Tem certeza que deseja excluir esta transação recorrente? Esta ação
                não pode ser desfeita.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete} className="bg-destructive">
                Excluir
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </MainLayout>
  );
}
