import { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import {
  Plus,
  Pencil,
  Trash2,
  MoreVertical,
  Tags,
} from 'lucide-react';
import * as LucideIcons from 'lucide-react';
import { useFinance } from '@/contexts/FinanceContext';
import { Category } from '@/types/finance';
import { MainLayout } from '@/components/layout/MainLayout';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CategoryType } from '@/enums/category-type.enum';

const categorySchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório').max(30),
  icon: z.string().min(1, 'Ícone é obrigatório'),
  color: z.string().min(1, 'Cor é obrigatória'),
  type: z.nativeEnum(CategoryType),
});

type CategoryFormData = z.infer<typeof categorySchema>;

const CATEGORY_COLORS = [
  '#ef4444', '#f97316', '#f59e0b', '#eab308',
  '#84cc16', '#22c55e', '#10b981', '#14b8a6',
  '#06b6d4', '#0ea5e9', '#3b82f6', '#6366f1',
  '#8b5cf6', '#a855f7', '#d946ef', '#ec4899',
  '#f43f5e', '#64748b',
];

const CATEGORY_ICONS = [
  'Utensils', 'Car', 'Home', 'Heart', 'GraduationCap', 'Gamepad2',
  'Shirt', 'Wrench', 'CreditCard', 'Wallet', 'Laptop', 'TrendingUp',
  'Gift', 'Plus', 'ShoppingCart', 'Plane', 'Music', 'Film',
  'Book', 'Coffee', 'Dumbbell', 'Pill', 'Baby', 'Dog',
  'Wifi', 'Smartphone', 'Monitor', 'Briefcase', 'Building', 'Store',
];

export default function Categories() {
  const { state, addCategory, updateCategory, deleteCategory } = useFinance();
  const [formOpen, setFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | undefined>();
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<string>(CategoryType.EXPENSE);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      type: CategoryType.EXPENSE,
      icon: 'Wallet',
      color: CATEGORY_COLORS[0],
    },
  });

  const selectedColor = watch('color');
  const selectedIcon = watch('icon');

  const filteredCategories = useMemo(() => {
    return state.categories.filter((c) => {
      if (activeTab === CategoryType.EXPENSE) return c.type === CategoryType.EXPENSE || c.type === CategoryType.BOTH;
      if (activeTab === CategoryType.INCOME) return c.type === CategoryType.INCOME || c.type === CategoryType.BOTH;
      return true;
    });
  }, [state.categories, activeTab]);

  const handleEdit = (category: Category) => {
    setEditingCategory(category);
    setValue('name', category.name);
    setValue('icon', category.icon);
    setValue('color', category.color);
    setValue('type', category.type);
    setFormOpen(true);
  };

  const handleClose = () => {
    setFormOpen(false);
    setEditingCategory(undefined);
    reset();
  };

  const onSubmit = (data: CategoryFormData) => {
    const categoryData = {
      name: data.name,
      icon: data.icon,
      color: data.color,
      type: data.type,
    };

    if (editingCategory) {
      updateCategory({ ...editingCategory, ...categoryData });
    } else {
      addCategory({ ...categoryData, isDefault: false });
    }
    handleClose();
  };

  const handleDelete = () => {
    if (deleteId) {
      deleteCategory(deleteId);
      setDeleteId(null);
    }
  };

  const renderIcon = (iconName: string, className?: string) => {
    const Icon = (LucideIcons as any)[iconName];
    if (!Icon) return null;
    return <Icon className={className} />;
  };

  const typeLabels: Record<string, string> = {
    [CategoryType.EXPENSE]: 'Despesas',
    [CategoryType.INCOME]: 'Receitas',
    [CategoryType.BOTH]: 'Ambos',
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
            <h1 className="text-3xl font-bold">Categorias</h1>
            <p className="text-muted-foreground mt-1">
              Personalize suas categorias de transações
            </p>
          </div>
          <Button onClick={() => setFormOpen(true)} className="gap-2">
            <Plus className="w-4 h-4" />
            Nova Categoria
          </Button>
        </motion.div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value={CategoryType.EXPENSE}>Despesas</TabsTrigger>
            <TabsTrigger value={CategoryType.INCOME}>Receitas</TabsTrigger>
            <TabsTrigger value="all">Todas</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-6">
            {filteredCategories.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  <Tags className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Nenhuma categoria encontrada</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {filteredCategories.map((category, index) => (
                  <motion.div
                    key={category.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.2, delay: index * 0.03 }}
                  >
                    <Card className="overflow-hidden hover:shadow-md transition-shadow">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div
                              className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
                              style={{ backgroundColor: category.color }}
                            >
                              {renderIcon(category.icon, 'w-5 h-5')}
                            </div>
                            <div>
                              <CardTitle className="text-base">
                                {category.name}
                              </CardTitle>
                              <Badge variant="outline" className="mt-1 text-xs">
                                {typeLabels[category.type]}
                              </Badge>
                            </div>
                          </div>
                          {!category.isDefault && (
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon">
                                  <MoreVertical className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem
                                  onClick={() => handleEdit(category)}
                                >
                                  <Pencil className="w-4 h-4 mr-2" />
                                  Editar
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  className="text-destructive"
                                  onClick={() => setDeleteId(category.id)}
                                >
                                  <Trash2 className="w-4 h-4 mr-2" />
                                  Excluir
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          )}
                        </div>
                      </CardHeader>
                      {category.isDefault && (
                        <CardContent className="pt-0">
                          <Badge
                            variant="secondary"
                            className="text-xs text-muted-foreground"
                          >
                            Padrão
                          </Badge>
                        </CardContent>
                      )}
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Form Modal */}
        <Dialog open={formOpen} onOpenChange={handleClose}>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingCategory ? 'Editar Categoria' : 'Nova Categoria'}
              </DialogTitle>
            </DialogHeader>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Name */}
              <div className="space-y-2">
                <Label htmlFor="name">Nome</Label>
                <Input
                  id="name"
                  placeholder="Ex: Streaming, Pets, Academia..."
                  {...register('name')}
                />
                {errors.name && (
                  <p className="text-sm text-destructive">{errors.name.message}</p>
                )}
              </div>

              {/* Type */}
              <div className="space-y-2">
                <Label>Tipo</Label>
                <Select
                  defaultValue={editingCategory?.type || CategoryType.EXPENSE}
                  onValueChange={(value) => setValue('type', value as CategoryType)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={CategoryType.EXPENSE}>Despesas</SelectItem>
                    <SelectItem value={CategoryType.INCOME}>Receitas</SelectItem>
                    <SelectItem value={CategoryType.BOTH}>Ambos</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Color */}
              <div className="space-y-2">
                <Label>Cor</Label>
                <div className="flex gap-2 flex-wrap">
                  {CATEGORY_COLORS.map((color) => (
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

              {/* Icon */}
              <div className="space-y-2">
                <Label>Ícone</Label>
                <div className="grid grid-cols-6 gap-2 p-3 bg-muted/30 rounded-lg max-h-48 overflow-y-auto">
                  {CATEGORY_ICONS.map((iconName) => (
                    <button
                      key={iconName}
                      type="button"
                      onClick={() => setValue('icon', iconName)}
                      className={cn(
                        'w-10 h-10 rounded-lg flex items-center justify-center transition-all',
                        selectedIcon === iconName
                          ? 'bg-primary text-primary-foreground'
                          : 'hover:bg-muted'
                      )}
                    >
                      {renderIcon(iconName, 'w-5 h-5')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Preview */}
              <div className="space-y-2">
                <Label>Preview</Label>
                <div className="flex items-center gap-3 p-4 bg-muted/30 rounded-lg">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center text-white"
                    style={{ backgroundColor: selectedColor }}
                  >
                    {renderIcon(selectedIcon, 'w-6 h-6')}
                  </div>
                  <div>
                    <p className="font-medium">{watch('name') || 'Nome da Categoria'}</p>
                    <p className="text-sm text-muted-foreground">
                      {typeLabels[watch('type')] || 'Despesas'}
                    </p>
                  </div>
                </div>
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
                  {editingCategory ? 'Salvar' : 'Adicionar'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation */}
        <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Excluir Categoria</AlertDialogTitle>
              <AlertDialogDescription>
                Tem certeza que deseja excluir esta categoria? Transações associadas
                não serão afetadas.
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
