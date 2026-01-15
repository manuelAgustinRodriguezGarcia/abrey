import type { Metadata } from 'next';
import './globals.scss';

export const metadata: Metadata = {
  title: 'Abrey - Gestión de Gastos',
  description: 'App para gestionar tus gastos, ingresos y ahorros',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}

