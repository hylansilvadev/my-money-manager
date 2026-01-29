import { useState } from 'react';
import { Plus, Edit2, Trash2, Building2, User, Phone } from 'lucide-react';
import { useFinance } from '@/contexts/FinanceContext';
import { Creditor, Debt } from '@/types/finance';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { Button } from '@/components/ui/button';
import { MainLayout } from '@/components/layout/MainLayout';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Progress } from '@/components/ui/progress';
import { CreditorForm } from '@/components/creditors/CreditorForm';
import { DebtForm } from '@/components/creditors/DebtForm';


export default function DebtsPage() {
  const { state, deleteCreditor, deleteDebt } = useFinance();
  const [isCreditorFormOpen, setIsCreditorFormOpen] = useState(false);
  const [isDebtFormOpen, setIsDebtFormOpen] = useState(false);
  const [editingCreditor, setEditingCreditor] = useState<Creditor | undefined>();
  const [editingDebt, setEditingDebt] = useState<Debt | undefined>();

  // Calculate totals
  const totalDebtAmount = state.debts.reduce((acc, d) => acc + d.remainingAmount, 0);
  
  return (
    <MainLayout>
       <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Dívidas e Credores</h1>
            <p className="text-muted-foreground mt-1">
              Gerencie empréstimos, financiamentos e quem você deve.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => {
              setEditingCreditor(undefined);
              setIsCreditorFormOpen(true);
            }}>
              <Building2 className="w-4 h-4 mr-2" />
              Novo Credor
            </Button>
            <Button onClick={() => {
              setEditingDebt(undefined);
              setIsDebtFormOpen(true);
            }}>
              <Plus className="w-4 h-4 mr-2" />
              Nova Dívida
            </Button>
          </div>
        </div>

        {/* Totals */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
               <CardTitle className="text-sm font-medium">Total em Dívidas</CardTitle>
               <Building2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-destructive">{formatCurrency(totalDebtAmount)}</div>
              <p className="text-xs text-muted-foreground">Valor restante a pagar</p>
            </CardContent>
          </Card>
          <Card>
             <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
               <CardTitle className="text-sm font-medium">Credores Ativos</CardTitle>
               <User className="h-4 w-4 text-muted-foreground" />
             </CardHeader>
             <CardContent>
               <div className="text-2xl font-bold">{state.creditors.length}</div>
             </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="debts" className="space-y-4">
          <TabsList>
            <TabsTrigger value="debts">Minhas Dívidas</TabsTrigger>
            <TabsTrigger value="creditors">Credores</TabsTrigger>
          </TabsList>
          
          <TabsContent value="debts" className="space-y-4">
             {state.debts.length === 0 ? (
               <Card className="border-dashed">
                 <CardContent className="flex flex-col items-center justify-center py-10 text-center">
                   <p className="text-muted-foreground mb-4">Nenhuma dívida cadastrada.</p>
                   <Button onClick={() => setIsDebtFormOpen(true)}>Adicionar Dívida</Button>
                 </CardContent>
               </Card>
             ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                   {state.debts.map(debt => {
                      const creditor = state.creditors.find(c => c.id === debt.creditorId);
                      const progress = ((debt.totalAmount - debt.remainingAmount) / debt.totalAmount) * 100;
                      
                      return (
                        <Card key={debt.id} className="relative">
                          <CardHeader className="pb-2">
                             <div className="flex justify-between items-start">
                               <div>
                                 <CardTitle className="text-base">{debt.description}</CardTitle>
                                 <CardDescription>{creditor?.name}</CardDescription>
                               </div>
                               <div className="text-right">
                                  <div className="font-bold text-lg text-destructive">{formatCurrency(debt.remainingAmount)}</div>
                                  <div className="text-xs text-muted-foreground">de {formatCurrency(debt.totalAmount)}</div>
                               </div>
                             </div>
                          </CardHeader>
                          <CardContent>
                             <div className="space-y-2">
                                <Progress value={progress} className="h-2" />
                                <div className="flex justify-between text-xs text-muted-foreground">
                                   <span>Pago: {Math.round(progress)}%</span>
                                   <span>Vence: {formatDate(debt.dueDate)}</span>
                                </div>
                             </div>
                             
                             <div className="flex justify-end gap-2 mt-4 pt-4 border-t">
                                <Button variant="ghost" size="sm" onClick={() => {
                                  setEditingDebt(debt);
                                  setIsDebtFormOpen(true);
                                }}>
                                  <Edit2 className="w-4 h-4" />
                                </Button>
                                <AlertDialog>
                                   <AlertDialogTrigger asChild>
                                      <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                                         <Trash2 className="w-4 h-4" />
                                      </Button>
                                   </AlertDialogTrigger>
                                   <AlertDialogContent>
                                     <AlertDialogHeader>
                                        <AlertDialogTitle>Excluir dívida?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                           Isso removerá o registro da dívida permanentemente.
                                        </AlertDialogDescription>
                                     </AlertDialogHeader>
                                     <AlertDialogFooter>
                                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                        <AlertDialogAction onClick={() => deleteDebt(debt.id)}>Excluir</AlertDialogAction>
                                     </AlertDialogFooter>
                                   </AlertDialogContent>
                                </AlertDialog>
                             </div>
                          </CardContent>
                        </Card>
                      );
                   })}
                </div>
             )}
          </TabsContent>

          <TabsContent value="creditors" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
               {state.creditors.map(creditor => (
                 <Card key={creditor.id}>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                       <CardTitle className="text-sm font-medium flex items-center gap-2">
                          <Building2 className="w-4 h-4" />
                          {creditor.name}
                       </CardTitle>
                       <div className="flex gap-1">
                          <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => {
                             setEditingCreditor(creditor);
                             setIsCreditorFormOpen(true);
                          }}>
                             <Edit2 className="h-4 w-4" />
                          </Button>
                           <AlertDialog>
                               <AlertDialogTrigger asChild>
                                  <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive">
                                     <Trash2 className="h-4 w-4" />
                                  </Button>
                               </AlertDialogTrigger>
                               <AlertDialogContent>
                                 <AlertDialogHeader>
                                    <AlertDialogTitle>Excluir credor?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                       Isso removerá o credor e pode afetar as dívidas vinculadas.
                                    </AlertDialogDescription>
                                 </AlertDialogHeader>
                                 <AlertDialogFooter>
                                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => deleteCreditor(creditor.id)}>Excluir</AlertDialogAction>
                                 </AlertDialogFooter>
                               </AlertDialogContent>
                            </AlertDialog>
                       </div>
                    </CardHeader>
                    <CardContent>
                       {creditor.phone && (
                         <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                            <Phone className="w-4 h-4" />
                            {creditor.phone}
                         </div>
                       )}
                       {creditor.description && (
                         <p className="text-sm text-muted-foreground">{creditor.description}</p>
                       )}
                    </CardContent>
                 </Card>
               ))}
            </div>
          </TabsContent>
        </Tabs>

        <CreditorForm 
          open={isCreditorFormOpen} 
          onClose={() => {
            setIsCreditorFormOpen(false);
            setEditingCreditor(undefined);
          }}
          creditor={editingCreditor}
        />

        <DebtForm 
          open={isDebtFormOpen} 
          onClose={() => {
            setIsDebtFormOpen(false);
            setEditingDebt(undefined);
          }}
          debt={editingDebt}
        />
       </div>
    </MainLayout>
  );
}
