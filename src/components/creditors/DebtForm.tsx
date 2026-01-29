import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import { useFinance } from '@/contexts/FinanceContext';
import { Debt, Creditor } from '@/types/finance';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import { toLocalDateString } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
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

const debtSchema = z.object({
  creditorId: z.string().min(1, 'Selecione um credor'),
  description: z.string().min(1, 'Descrição é obrigatória').max(100),
  totalAmount: z.number().min(0.01, 'Valor deve ser positivo'),
  remainingAmount: z.number().min(0, 'Valor restante inválido'),
  dueDate: z.date(),
  status: z.enum(['paid', 'pending']),
});

type DebtFormData = z.infer<typeof debtSchema>;

interface DebtFormProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly debt?: Debt;
}

export function DebtForm({ open, onClose, debt }: DebtFormProps) {
  const { state, addDebt, updateDebt } = useFinance();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<DebtFormData>({
    resolver: zodResolver(debtSchema),
    defaultValues: {
      description: '',
      totalAmount: 0,
      remainingAmount: 0,
      status: 'pending',
      dueDate: new Date(),
    },
  });

  const selectedDate = watch('dueDate');

  useEffect(() => {
    if (debt) {
      reset({
        creditorId: debt.creditorId,
        description: debt.description,
        totalAmount: debt.totalAmount,
        remainingAmount: debt.remainingAmount,
        dueDate: new Date(debt.dueDate),
        status: debt.status,
      });
    } else {
      reset({
        description: '',
        totalAmount: 0,
        remainingAmount: 0,
        status: 'pending',
        dueDate: new Date(),
      });
    }
  }, [debt, open, reset]);

  const onSubmit = (data: DebtFormData) => {
    const debtData = {
      creditorId: data.creditorId,
      description: data.description,
      totalAmount: data.totalAmount,
      remainingAmount: data.remainingAmount,
      dueDate: toLocalDateString(data.dueDate),
      status: data.status,
    };

    if (debt) {
      updateDebt({ ...debt, ...debtData });
    } else {
      addDebt(debtData);
    }
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {debt ? 'Editar Dívida' : 'Nova Dívida'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
           {/* Creditor Select */}
           <div className="space-y-2">
            <Label>Credor</Label>
            <Select 
              onValueChange={(value) => setValue('creditorId', value)}
              defaultValue={debt?.creditorId}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione..." />
              </SelectTrigger>
              <SelectContent>
                {state.creditors.map((creditor) => (
                  <SelectItem key={creditor.id} value={creditor.id}>
                    {creditor.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.creditorId && (
              <p className="text-sm text-destructive">{errors.creditorId.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Descrição</Label>
            <Input
              id="description"
              placeholder="Ex: Empréstimo pessoal, Financiamento..."
              {...register('description')}
            />
            {errors.description && (
              <p className="text-sm text-destructive">{errors.description.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div className="space-y-2">
                <Label htmlFor="totalAmount">Valor Original</Label>
                <Input
                  id="totalAmount"
                  type="number"
                  step="0.01"
                  {...register('totalAmount', { valueAsNumber: true })}
                />
             </div>
             <div className="space-y-2">
                <Label htmlFor="remainingAmount">Valor Restante</Label>
                <Input
                  id="remainingAmount"
                  type="number"
                  step="0.01"
                  {...register('remainingAmount', { valueAsNumber: true })}
                />
             </div>
          </div>

          <div className="space-y-2">
            <Label>Próximo Vencimento</Label>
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
                  onSelect={(date) => date && setValue('dueDate', date)}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit">
              {debt ? 'Salvar' : 'Adicionar Dívida'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
