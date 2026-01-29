import { MainLayout } from '@/components/layout/MainLayout';
import { AccountList } from '@/components/accounts/AccountList';

export default function Accounts() {
  return (
    <MainLayout>
      <div className="space-y-4">
        <AccountList />
      </div>
    </MainLayout>
  );
}
