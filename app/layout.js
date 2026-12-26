import './globals.css';
import { ToastProvider } from '@/components/Toast';

export const metadata = {
  title: 'XShop - Shop Smart, Live Better',
  description: 'XShop demo store: single-product e-commerce website with a complete admin panel.',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#3f1980',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
