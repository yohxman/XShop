import AdminShell from '@/components/admin/AdminShell';

export const metadata = { title: 'XShop Admin Panel' };

export default function AdminLayout({ children }) {
  return <AdminShell>{children}</AdminShell>;
}
