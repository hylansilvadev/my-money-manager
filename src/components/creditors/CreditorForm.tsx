import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useFinance } from '@/contexts/FinanceContext';
import { Creditor } from '@/types/finance';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';

const creditorSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório').max(50),
  description: z.string().max(200).optional(),
  phone: z.string().max(20).optional(),
});

type CreditorFormData = z.infer<typeof creditorSchema>;

interface CreditorFormProps {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly creditor?: Creditor;
}

export function CreditorForm({ open, onClose, creditor }: CreditorFormProps) {
  const { addCreditor, updateCreditor } = useFinance();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreditorFormData>({
    resolver: zodResolver(creditorSchema),
    defaultValues: {
      name: '',
      description: '',
      phone: '',
    },
  });

  useEffect(() => {
    if (creditor) {
      reset({
        name: creditor.name,
        description: creditor.description || '',
        phone: creditor.phone || '',
      });
    } else {
      reset({
        name: '',
        description: '',
        phone: '',
      });
    }
  }, [creditor, open, reset]);

  const onSubmit = (data: CreditorFormData) => {
    if (creditor) {
      updateCreditor({
        ...creditor,
        name: data.name,
        description: data.description,
        phone: data.phone,
      });
    } else {
      addCreditor(data);
    }
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>
            {creditor ? 'Editar Credor' : 'Novo Credor'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nome / Empresa</Label>
            <Input
              id="name"
              placeholder="Ex: Banco X, Fulano de Tal..."
              {...register('name')}
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Telefone / Contato</Label>
            <Input
              id="phone"
              placeholder="(XX) XXXXX-XXXX"
              {...register('phone')}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Observações</Label>
            <Textarea
              id="description"
              placeholder="Informações adicionais..."
              {...register('description')}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit">
              {creditor ? 'Salvar' : 'Criar Credor'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
