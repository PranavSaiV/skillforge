import { Sidebar } from '../components/Sidebar';
import { DashboardLayout } from '../components/ProComponents';

export function DashboardWrapper({ children, title, subtitle }) {
  return (
    <div className="flex">
      <Sidebar />
      <main className="flex-1 md:ml-64">
        <DashboardLayout title={title} subtitle={subtitle}>
          {children}
        </DashboardLayout>
      </main>
    </div>
  );
}
