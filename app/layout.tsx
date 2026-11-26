import './globals.css';
import type { ReactNode } from 'react';
import Providers from './providers';
import Header from '@/components/Header';

export const metadata = { title: 'YourBrand: create and launch a token' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <Header />
          <main>{children}</main>
        </Providers>
      </body>
    </html>
  );
}
