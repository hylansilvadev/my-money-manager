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
  CreditCard as CardIcon,
  Calendar,
  DollarSign,
  FileText,
  ShoppingBag,
} from 'lucide-react';
import { useFinance } from '@/contexts/FinanceContext';
import { CreditCard, CARD_BRANDS, Transaction } from '@/types/finance';
import { CardBrand } from '@/enums/card-brand.enum';
import { formatCurrency, getMonthName, formatDate } from '@/lib/formatters';
import { MainLayout } from '@/components/layout/MainLayout';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { TransactionForm } from '@/components/transactions/TransactionForm';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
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

const cardSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório').max(50),
  lastDigits: z.string().length(4, 'Deve ter 4 dígitos'),
  limit: z.number().min(0, 'Limite deve ser positivo'),
  closingDay: z.number().min(1).max(31),
  dueDay: z.number().min(1).max(31),
  color: z.string(),
  brand: z.nativeEnum(CardBrand),
  isActive: z.boolean(),
});

type CardFormData = z.infer<typeof cardSchema>;

const CARD_COLORS = [
  '#1e40af', // Blue
  '#047857', // Green
  '#b91c1c', // Red
  '#7c3aed', // Purple
  '#ea580c', // Orange
  '#0891b2', // Cyan
  '#be185d', // Pink
  '#374151', // Gray
];

export default function Cards() {
  const { state, addCard, updateCard, deleteCard } = useFinance();
  const [formOpen, setFormOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<CreditCard | undefined>();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  
  // Invoice Sheet State
  const [invoiceCard, setInvoiceCard] = useState<CreditCard | null>(null);
  const [isTransactionFormOpen, setIsTransactionFormOpen] = useState(false);
  const [invoiceMonth, setInvoiceMonth] = useState(new Date().getMonth());
  const [invoiceYear, setInvoiceYear] = useState(new Date().getFullYear());

  const invoiceTransactions = invoiceCard
    ? state.transactions.filter((t) => {
        if (t.cardId !== invoiceCard.id) return false;
        const date = new Date(t.date);
        return (
          date.getMonth() === invoiceMonth &&
          date.getFullYear() === invoiceYear
        );
      })
    : [];

  const invoiceTotal = invoiceTransactions.reduce((acc, t) => acc + t.amount, 0);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<CardFormData>({
    resolver: zodResolver(cardSchema),
    defaultValues: {
      color: CARD_COLORS[0],
      brand: CardBrand.VISA,
      closingDay: 1,
      dueDay: 10,
      isActive: true,
    },
  });

  const selectedColor = watch('color');

  const handleEdit = (card: CreditCard) => {
    setEditingCard(card);
    setValue('name', card.name);
    setValue('lastDigits', card.lastDigits);
    setValue('limit', card.limit);
    setValue('closingDay', card.closingDay);
    setValue('dueDay', card.dueDay);
    setValue('color', card.color);
    setValue('brand', card.brand);
    setValue('isActive', card.isActive);
    setFormOpen(true);
  };

  const handleClose = () => {
    setFormOpen(false);
    setEditingCard(undefined);
    reset();
  };

  const onSubmit = (data: CardFormData) => {
    const cardData = {
      name: data.name,
      lastDigits: data.lastDigits,
      limit: data.limit,
      closingDay: data.closingDay,
      dueDay: data.dueDay,
      color: data.color,
      brand: data.brand,
      isActive: data.isActive,
    };

    if (editingCard) {
      updateCard({ ...editingCard, ...cardData });
    } else {
      addCard(cardData);
    }
    handleClose();
  };

  const handleDelete = () => {
    if (deleteId) {
      deleteCard(deleteId);
      setDeleteId(null);
    }
  };

  const getCardExpenses = (cardId: string) => {
    const currentDate = new Date();
    const card = state.creditCards.find((c) => c.id === cardId);
    if (!card) return 0;

    return state.transactions
      .filter((t) => {
        if (t.cardId !== cardId || t.paymentMethod !== 'credit') return false;
        const date = new Date(t.date);
        return (
          date.getMonth() === currentDate.getMonth() &&
          date.getFullYear() === currentDate.getFullYear()
        );
      })
      .reduce((sum, t) => sum + t.amount, 0);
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
            <h1 className="text-3xl font-bold">Cartões de Crédito</h1>
            <p className="text-muted-foreground mt-1">
              Gerencie seus cartões e acompanhe suas faturas
            </p>
          </div>
          <Button onClick={() => setFormOpen(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            Novo Cartão
          </Button>
        </motion.div>

        {/* Cards Grid */}
        {state.creditCards.length === 0 ? (
          <div className="py-12 text-center text-muted-foreground bg-card rounded-xl border">
            <CardIcon className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>Nenhum cartão cadastrado</p>
            <p className="text-sm mt-1">
              Adicione seus cartões para controlar suas faturas
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {state.creditCards.map((card, index) => {
              const expenses = getCardExpenses(card.id);
              const usagePercent = card.limit > 0 ? (expenses / card.limit) * 100 : 0;
              const brandLabels: Record<CardBrand, string> = {
                [CardBrand.VISA]: 'Visa',
                [CardBrand.MASTERCARD]: 'Mastercard',
                [CardBrand.ELO]: 'Elo',
                [CardBrand.AMEX]: 'Amex',
                [CardBrand.OTHER]: 'Outro',
              };

              return (
                <motion.div
                  key={card.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.2, delay: index * 0.05 }}
                  className={cn(
                    'relative overflow-hidden rounded-2xl p-6 text-white',
                    !card.isActive && 'opacity-60'
                  )}
                  style={{ backgroundColor: card.color }}
                >
                  {/* Card Pattern */}
                  <div className="absolute top-0 right-0 w-32 h-32 opacity-10 pointer-events-none">
                    <div className="w-full h-full rounded-full border-4 border-white transform translate-x-8 -translate-y-8" />
                  </div>

                  {/* Header */}
                  <div className="relative z-10 flex items-start justify-between mb-6">
                    <div>
                      <p className="text-white/70 text-sm">{brandLabels[card.brand]}</p>
                      <p className="font-bold text-lg">{card.name}</p>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-white hover:bg-white/20"
                        >
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setInvoiceCard(card)}>
                          <FileText className="w-4 h-4 mr-2" />
                          Ver Fatura
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleEdit(card)}>
                          <Pencil className="w-4 h-4 mr-2" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          className="text-destructive"
                          onClick={() => setDeleteId(card.id)}
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Excluir
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  {/* Card Number */}
                  <p className="font-mono text-lg mb-6 tracking-widest">
                    •••• •••• •••• {card.lastDigits}
                  </p>

                  {/* Usage */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-white/70">Fatura Atual</span>
                      <span className="font-semibold">{formatCurrency(expenses)}</span>
                    </div>
                    <Progress
                      value={Math.min(usagePercent, 100)}
                      className="h-2 bg-white/20"
                    />
                    <div className="flex justify-between text-xs text-white/60">
                      <span>Limite: {formatCurrency(card.limit)}</span>
                      <span>
                        Disponível: {formatCurrency(Math.max(card.limit - expenses, 0))}
                      </span>
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="flex items-center gap-4 mt-4 pt-4 border-t border-white/20 text-sm">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-4 h-4 text-white/60" />
                      <span className="text-white/70">Fecha: {card.closingDay}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <DollarSign className="w-4 h-4 text-white/60" />
                      <span className="text-white/70">Vence: {card.dueDay}</span>
                    </div>
                  </div>

                  {!card.isActive && (
                    <Badge className="absolute top-4 right-14 bg-white/20">
                      Inativo
                    </Badge>
                  )}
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
                {editingCard ? 'Editar Cartão' : 'Novo Cartão'}
              </DialogTitle>
            </DialogHeader>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Name */}
              <div className="space-y-2">
                <Label htmlFor="name">Nome do Cartão</Label>
                <Input
                  id="name"
                  placeholder="Ex: Nubank, Inter, Itaú..."
                  {...register('name')}
                />
                {errors.name && (
                  <p className="text-sm text-destructive">{errors.name.message}</p>
                )}
              </div>

              {/* Last Digits */}
              <div className="space-y-2">
                <Label htmlFor="lastDigits">Últimos 4 Dígitos</Label>
                <Input
                  id="lastDigits"
                  placeholder="0000"
                  maxLength={4}
                  {...register('lastDigits')}
                />
                {errors.lastDigits && (
                  <p className="text-sm text-destructive">
                    {errors.lastDigits.message}
                  </p>
                )}
              </div>

              {/* Brand */}
              <div className="space-y-2">
                <Label>Bandeira</Label>
                <Select
                  defaultValue={editingCard?.brand || CardBrand.VISA}
                  onValueChange={(value) => setValue('brand', value as CardBrand)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CARD_BRANDS.map((brand) => (
                      <SelectItem key={brand.value} value={brand.value}>
                        {brand.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Limit */}
              <div className="space-y-2">
                <Label htmlFor="limit">Limite (R$)</Label>
                <Input
                  id="limit"
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0,00"
                  {...register('limit', { valueAsNumber: true })}
                />
                {errors.limit && (
                  <p className="text-sm text-destructive">{errors.limit.message}</p>
                )}
              </div>

              {/* Dates */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="closingDay">Dia de Fechamento</Label>
                  <Input
                    id="closingDay"
                    type="number"
                    min="1"
                    max="31"
                    {...register('closingDay', { valueAsNumber: true })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dueDay">Dia de Vencimento</Label>
                  <Input
                    id="dueDay"
                    type="number"
                    min="1"
                    max="31"
                    {...register('dueDay', { valueAsNumber: true })}
                  />
                </div>
              </div>

              {/* Color */}
              <div className="space-y-2">
                <Label>Cor do Cartão</Label>
                <div className="flex gap-2 flex-wrap">
                  {CARD_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setValue('color', color)}
                      className={cn(
                        'w-8 h-8 rounded-full transition-all',
                        selectedColor === color && 'ring-2 ring-offset-2 ring-primary'
                      )}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              {/* Active */}
              <div className="flex items-center justify-between">
                <Label htmlFor="isActive">Cartão Ativo</Label>
                <Switch
                  id="isActive"
                  checked={watch('isActive')}
                  onCheckedChange={(checked) => setValue('isActive', checked)}
                />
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
                  {editingCard ? 'Salvar' : 'Adicionar'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation */}
        <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Excluir Cartão</AlertDialogTitle>
              <AlertDialogDescription>
                Tem certeza que deseja excluir este cartão? Esta ação não pode ser
                desfeita.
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

        <Sheet open={!!invoiceCard} onOpenChange={() => setInvoiceCard(null)}>
          <SheetContent className="w-full sm:w-[540px] flex flex-col h-full">
            <SheetHeader className="mb-4">
              <SheetTitle className="flex items-center gap-2">
                <CardIcon className="w-5 h-5 text-primary" />
                Fatura - {invoiceCard?.name}
              </SheetTitle>
              <SheetDescription>
                Gerencie os itens da fatura deste cartão
              </SheetDescription>
            </SheetHeader>

            <div className="flex gap-4 mb-4">
              <Select
                value={invoiceMonth.toString()}
                onValueChange={(val) => setInvoiceMonth(parseInt(val))}
              >
                <SelectTrigger className="w-[140px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 12 }).map((_, i) => (
                    <SelectItem key={i} value={i.toString()}>
                      {getMonthName(i)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={invoiceYear.toString()}
                onValueChange={(val) => setInvoiceYear(parseInt(val))}
              >
                <SelectTrigger className="w-[100px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[2024, 2025, 2026, 2027].map((y) => (
                    <SelectItem key={y} value={y.toString()}>
                      {y}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="bg-muted/50 p-4 rounded-lg mb-4 flex justify-between items-center">
              <div>
                <p className="text-sm text-muted-foreground">Total da Fatura</p>
                <p className="text-2xl font-bold">{formatCurrency(invoiceTotal)}</p>
              </div>
              <Badge
                variant={
                  invoiceTotal > (invoiceCard?.limit || 0)
                    ? 'destructive'
                    : 'default'
                }
              >
                {invoiceCard?.limit
                  ? ((invoiceTotal / invoiceCard.limit) * 100).toFixed(0)
                  : 0}
                % do Limite
              </Badge>
            </div>

            <div className="flex-1 overflow-hidden relative border rounded-md">
              <ScrollArea className="h-full">
                <div className="p-4 space-y-3">
                  {invoiceTransactions.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <ShoppingBag className="w-12 h-12 mx-auto mb-2 opacity-20" />
                      <p>Nenhuma compra nesta fatura</p>
                    </div>
                  ) : (
                    invoiceTransactions.map((t) => (
                      <div
                        key={t.id}
                        className="flex justify-between items-center p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-primary/10 rounded-full text-primary">
                            <ShoppingBag className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="font-medium">{t.description}</p>
                            <p className="text-xs text-muted-foreground">
                              {formatDate(t.date)}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">{formatCurrency(t.amount)}</p>
                          {/* We could enhance this to show category name if we fetch it */}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>
            </div>

            <div className="pt-4 mt-auto">
              <Button
                className="w-full gap-2"
                onClick={() => setIsTransactionFormOpen(true)}
              >
                <Plus className="w-4 h-4" />
                Adicionar Compra na Fatura
              </Button>
            </div>
          </SheetContent>
        </Sheet>

        {invoiceCard && (
          <TransactionForm
            open={isTransactionFormOpen}
            onClose={() => setIsTransactionFormOpen(false)}
            defaultValues={{
              cardId: invoiceCard.id,
              type: 'expense',
              paymentMethod: 'credit',
              date: new Date(invoiceYear, invoiceMonth, new Date().getDate()),
            }}
          />
        )}
      </div>
    </MainLayout>
  );
}
