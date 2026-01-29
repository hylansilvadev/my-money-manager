import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useFinance } from '@/contexts/FinanceContext';
import { BankAccount } from '@/types/finance';
import { AccountType } from '@/enums/account-type.enum';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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

const ACCOUNT_TYPES = [
  { value: AccountType.CHECKING, label: 'Conta Corrente' },
  { value: AccountType.SAVINGS, label: 'Poupança' },
  { value: AccountType.INVESTMENT, label: 'Investimentos' },
  { value: AccountType.CASH, label: 'Dinheiro' },
  { value: AccountType.OTHER, label: 'Outro' },
];

const accountSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório').max(50),
  type: z.nativeEnum(AccountType),
  initialBalance: z.number(),
  color: z.string().min(1, 'Cor é obrigatória'),
});

type AccountFormData = z.infer<typeof accountSchema>;

interface AccountFormProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly account?: BankAccount;
}

export function AccountForm({ open, onClose, account }: AccountFormProps) {
  const { addAccount, updateAccount } = useFinance();

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { errors },
  } = useForm<AccountFormData>({
    resolver: zodResolver(accountSchema),
    defaultValues: {
      name: '',
      type: AccountType.CHECKING,
      initialBalance: 0,
      color: '#3b82f6',
    },
  });

  const selectedType = watch('type');

  useEffect(() => {
    if (account) {
      reset({
        name: account.name,
        type: account.type,
        initialBalance: account.initialBalance,
        color: account.color,
      });
    } else {
      reset({
        name: '',
        type: AccountType.CHECKING,
        initialBalance: 0,
        color: '#3b82f6',
      });
    }
  }, [account, open, reset]);

  const onSubmit = (data: AccountFormData) => {
    if (account) {
      updateAccount({
        ...account,
        ...data,
      });
    } else {
      addAccount({
        ...data,
        isActive: true,
      });
    }
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {account ? 'Editar Conta' : 'Nova Conta'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nome da Conta</Label>
            <Input
              id="name"
              placeholder="Ex: Nubank, Carteira..."
              {...register('name')}
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="type">Tipo</Label>
              <Select
                value={selectedType}
                onValueChange={(value) => setValue('type', value as AccountFormData['type'])}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione" />
                </SelectTrigger>
                <SelectContent>
                  {ACCOUNT_TYPES.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="color">Cor</Label>
              <div className="flex items-center gap-2">
                <Input
                  id="color"
                  type="color"
                  className="w-12 h-10 p-1 cursor-pointer"
                  {...register('color')}
                />
                <span className="text-sm text-muted-foreground">
                  {watch('color')}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="initialBalance">Saldo Inicial</Label>
            <Input
              id="initialBalance"
              type="number"
              step="0.01"
              placeholder="0,00"
              {...register('initialBalance', { valueAsNumber: true })}
            />
             <p className="text-xs text-muted-foreground">
               Saldo atual de quando você começou a monitorar.
             </p>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit">
              {account ? 'Salvar Alterações' : 'Criar Conta'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
