'use client';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { CLUSTER } from '@/lib/config';

const WalletButton = dynamic(
  async () => (await import('@solana/wallet-adapter-react-ui')).WalletMultiButton,
  { ssr: false },
);

export default function Header() {
  return (
    <header className="top">
      {/* Change YourBrand to your own name and add your own logo */}
      <Link href="/" className="brand">YourBrand</Link>
      <nav>
        <Link href="/">Create</Link>
        <Link href="/liquidity">Liquidity</Link>
      </nav>
      <span className="net">{CLUSTER}</span>
      <WalletButton />
    </header>
  );
}
