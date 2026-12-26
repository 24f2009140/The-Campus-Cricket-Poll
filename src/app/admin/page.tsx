import { AdminDashboard } from '@/components/AdminDashboard';
import { StadiumBackground } from '@/components/StadiumBackground';

export const metadata = {
  title: 'Admin | JNTU Manthani Cricket Series Poll',
};

export default function AdminPage() {
  return (
    <div className="relative min-h-screen">
      <StadiumBackground />
      <div className="relative z-10">
        <AdminDashboard />
      </div>
    </div>
  );
}
