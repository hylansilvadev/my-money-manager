import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';
import { CalendarIcon, X } from 'lucide-react';
import { useFinance } from '@/contexts/FinanceContext';
import { Transaction, PAYMENT_METHODS, TRANSACTION_STATUS } from '@/types/finance';
import { TransactionType } from '@/enums/transaction-type.enum';
import { PaymentMethod } from '@/enums/payment-method.enum';
import { TransactionStatus } from '@/enums/transaction-status.enum';
import { CategoryType } from '@/enums/category-type.enum';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Calendar } from '@/components/ui/calendar';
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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { toLocalDateString } from '@/lib/formatters';

const transactionSchema = z.object({
  description: z.string().min(1, 'Descrição é obrigatória').max(100),
  amount: z.number().min(0.01, 'Valor deve ser maior que zero'),
  date: z.date(),
  type: z.nativeEnum(TransactionType),
  categoryId: z.string().min(1, 'Categoria é obrigatória'),
  paymentMethod: z.nativeEnum(PaymentMethod),
  status: z.nativeEnum(TransactionStatus),
  cardId: z.string().nullish(),
  bankAccountId: z.string().nullish(),
  notes: z.string().max(500).nullish(),
});

type TransactionFormData = z.infer<typeof transactionSchema>;

interface TransactionFormProps {
  open: boolean;
  onClose: () => void;
  transaction?: Transaction;
  defaultValues?: Partial<TransactionFormData>;
}

export function TransactionForm({ open, onClose, transaction, defaultValues }: TransactionFormProps) {
  const { state, addTransaction, updateTransaction } = useFinance();
  const [type, setType] = useState<TransactionType>(transaction?.type || defaultValues?.type || TransactionType.EXPENSE);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<TransactionFormData>({
    resolver: zodResolver(transactionSchema),
    defaultValues: {
      type: TransactionType.EXPENSE,
      paymentMethod: PaymentMethod.PIX,
      status: TransactionStatus.PAID,
      date: new Date(),
      ...defaultValues,
    },
  });

  // Reset form when opening or when transaction changes
  useEffect(() => {
    if (open) {
      if (transaction) {
        reset({
          description: transaction.description,
          amount: Number(transaction.amount),
          date: new Date(transaction.date),
          type: transaction.type,
          categoryId: transaction.categoryId,
          paymentMethod: transaction.paymentMethod,
          status: transaction.status,
          cardId: transaction.cardId ?? null,
          bankAccountId: transaction.bankAccountId ?? null,
          notes: transaction.notes ?? null,
        });
        setType(transaction.type);
      } else {
        reset({
          description: '',
          amount: 0,
          date: new Date(),
          type: 'expense',
          paymentMethod: 'pix',
          status: 'paid',
          categoryId: '',
          cardId: null,
          bankAccountId: null,
          notes: '',
          ...defaultValues,
        });
        setType(defaultValues?.type || TransactionType.EXPENSE);
      }
    }
  }, [open, transaction, reset, defaultValues]);

  const selectedDate = watch('date');
  const selectedPaymentMethod = watch('paymentMethod');
  const selectedCategory = watch('categoryId');
  const selectedCard = watch('cardId');
  const selectedAccount = watch('bankAccountId');
  const selectedStatus = watch('status');

  const filteredCategories = state.categories.filter(
    (c) => c.type === type || c.type === CategoryType.BOTH
  );

  const onSubmit = (data: TransactionFormData) => {
    const transactionData = {
      description: data.description,
      amount: data.amount,
      date: toLocalDateString(data.date),
      type,
      categoryId: data.categoryId,
      paymentMethod: data.paymentMethod,
      status: data.status,
      // Send null to clear the field in the database if not applicable
      cardId: data.paymentMethod === PaymentMethod.CREDIT ? data.cardId : null,
      bankAccountId: [PaymentMethod.DEBIT, PaymentMethod.PIX, PaymentMethod.TRANSFER, PaymentMethod.CASH].includes(data.paymentMethod) ? data.bankAccountId : null,
      notes: data.notes,
    };

    if (transaction) {
      // Cast to any to allow nulls, as the Transaction type definition might be strict
      updateTransaction({ ...transaction, ...transactionData } as any);
    } else {
      addTransaction(transactionData as any);
    }

    reset();
    onClose();
  };

  const handleTypeChange = (newType: TransactionType) => {
    setType(newType);
    setValue('type', newType);
    setValue('categoryId', '');
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {transaction ? 'Editar Transação' : 'Nova Transação'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Type Toggle */}
          <div className="flex gap-2 p-1 bg-muted rounded-lg">
            <button
              type="button"
              onClick={() => handleTypeChange(TransactionType.EXPENSE)}
              className={cn(
                'flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all',
                type === TransactionType.EXPENSE
                  ? 'bg-expense text-expense-foreground shadow'
                  : 'hover:bg-muted-foreground/10'
              )}
            >
              Saída
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange(TransactionType.INCOME)}
              className={cn(
                'flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all',
                type === TransactionType.INCOME
                  ? 'bg-income text-income-foreground shadow'
                  : 'hover:bg-muted-foreground/10'
              )}
            >
              Entrada
            </button>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Descrição</Label>
            <Input
              id="description"
              placeholder="Ex: Supermercado, Salário..."
              {...register('description')}
            />
            {errors.description && (
              <p className="text-sm text-destructive">{errors.description.message}</p>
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

          {/* Date */}
          <div className="space-y-2">
            <Label>Data</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    'w-full justify-start text-left font-normal',
                    !selectedDate && 'text-muted-foreground'
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {selectedDate ? format(selectedDate, 'PPP') : 'Selecione uma data'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={(date) => date && setValue('date', date)}
                  initialFocus
                  className="p-3 pointer-events-auto"
                />
              </PopoverContent>
            </Popover>
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label>Categoria</Label>
            <Select value={selectedCategory} onValueChange={(value) => setValue('categoryId', value)}>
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
              <p className="text-sm text-destructive">{errors.categoryId.message}</p>
            )}
          </div>

          {/* Payment Method */}
          <div className="space-y-2">
            <Label>Forma de Pagamento</Label>
            <Select
              value={selectedPaymentMethod}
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

          {/* Card Selection (only for credit) */}
          {selectedPaymentMethod === 'credit' && state.creditCards.length > 0 && (
            <div className="space-y-2">
              <Label>Cartão de Crédito</Label>
              <Select value={selectedCard} onValueChange={(value) => setValue('cardId', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um cartão" />
                </SelectTrigger>
                <SelectContent>
                  {state.creditCards
                    .filter((c) => c.isActive)
                    .map((card) => (
                      <SelectItem key={card.id} value={card.id}>
                        {card.name} (**** {card.lastDigits})
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Bank Account Selection (for debit, pix, transfer, sometimes cash) */}
          {['debit', 'pix', 'transfer', 'cash'].includes(selectedPaymentMethod) && state.accounts.length > 0 && (
            <div className="space-y-2">
              <Label>Conta Bancária / Carteira</Label>
              <Select value={selectedAccount} onValueChange={(value) => setValue('bankAccountId', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione uma conta" />
                </SelectTrigger>
                <SelectContent>
                  {state.accounts
                    .filter((a) => a.isActive)
                    .map((account) => (
                      <SelectItem key={account.id} value={account.id}>
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-2 h-2 rounded-full" 
                            style={{ backgroundColor: account.color }}
                          />
                          {account.name}
                        </div>
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Status */}
          <div className="space-y-2">
            <Label>Status</Label>
            <Select
              value={selectedStatus}
              onValueChange={(value) => setValue('status', value as any)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {TRANSACTION_STATUS.map((status) => (
                  <SelectItem key={status.value} value={status.value}>
                    {status.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Observações (opcional)</Label>
            <Textarea
              id="notes"
              placeholder="Adicione uma nota..."
              {...register('notes')}
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancelar
            </Button>
            <Button type="submit" className="flex-1">
              {transaction ? 'Salvar' : 'Adicionar'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
