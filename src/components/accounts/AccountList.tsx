import { useState } from 'react';
import { Plus, Edit2, Trash2, Landmark, Wallet, TrendingUp, CircleDollarSign } from 'lucide-react';
import { useFinance } from '@/contexts/FinanceContext';
import { BankAccount } from '@/types/finance';
import { AccountType } from '@/enums/account-type.enum';
import { TransactionType } from '@/enums/transaction-type.enum';
import { formatCurrency } from '@/lib/formatters';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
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
import { AccountForm } from './AccountForm';

export function AccountList() {
  const { state, deleteAccount } = useFinance();
  const [editingAccount, setEditingAccount] = useState<BankAccount | undefined>(undefined);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const calculateBalance = (account: BankAccount) => {
    const accountTransactions = state.transactions.filter(
      (t) => t.bankAccountId === account.id
    );

    const total = accountTransactions.reduce((acc, t) => {
      // Income adds to balance, Expense subtracts
      if (t.type === TransactionType.INCOME) return acc + t.amount;
      return acc - t.amount;
    }, 0);

    return account.initialBalance + total;
  };

  const getIcon = (type: BankAccount['type']) => {
    switch (type) {
      case AccountType.CHECKING: return Landmark;
      case AccountType.SAVINGS: return Wallet;
      case AccountType.INVESTMENT: return TrendingUp;
      case AccountType.CASH: return CircleDollarSign;
      default: return Landmark;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Minhas Contas</h2>
          <p className="text-muted-foreground">Gerencie seus saldos bancários e dinheiro.</p>
        </div>
        <Button onClick={() => {
          setEditingAccount(undefined);
          setIsFormOpen(true);
        }}>
          <Plus className="w-4 h-4 mr-2" />
          Nova Conta
        </Button>
      </div>

      {state.accounts.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-10 text-center">
            <Landmark className="h-10 w-10 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium">Nenhuma conta cadastrada</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Cadastre suas contas bancárias para controlar seus saldos.
            </p>
            <Button onClick={() => setIsFormOpen(true)}>
              Cadastrar Conta
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {state.accounts.map((account) => {
            const Icon = getIcon(account.type);
            const balance = calculateBalance(account);
            
            return (
              <Card key={account.id} className="relative overflow-hidden transition-all hover:shadow-md">
                 <div 
                   className="absolute left-0 top-0 w-1 h-full" 
                   style={{ backgroundColor: account.color }}
                 />
                 <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                   <CardTitle className="text-sm font-medium flex items-center gap-2">
                     <Icon className="h-4 w-4" style={{ color: account.color }} />
                     {account.name}
                   </CardTitle>
                   <div className="flex gap-1">
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-7 w-7"
                        onClick={() => {
                          setEditingAccount(account);
                          setIsFormOpen(true);
                        }}
                      >
                        <Edit2 className="h-3 w-3" />
                      </Button>
                      
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-7 w-7 text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Excluir conta?</AlertDialogTitle>
                            <AlertDialogDescription>
                              Isso excluirá a conta "{account.name}". As transações vinculadas permanecerão, mas perderão o vínculo com a conta.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction 
                              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                              onClick={() => deleteAccount(account.id)}
                            >
                              Excluir
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                   </div>
                 </CardHeader>
                 <CardContent>
                   <div className={`text-2xl font-bold ${balance < 0 ? 'text-destructive' : ''}`}>
                     {formatCurrency(balance)}
                   </div>
                   <p className="text-xs text-muted-foreground capitalize mt-1">
                     {account.type === AccountType.CHECKING ? 'Conta Corrente' :
                      account.type === AccountType.SAVINGS ? 'Poupança' :
                      account.type === AccountType.INVESTMENT ? 'Investimento' : 
                      account.type === AccountType.CASH ? 'Dinheiro' : 'Outro'}
                   </p>
                 </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <AccountForm 
        open={isFormOpen} 
        onClose={() => {
          setIsFormOpen(false);
          setEditingAccount(undefined);
        }}
        account={editingAccount}
      />
    </div>
  );
}
