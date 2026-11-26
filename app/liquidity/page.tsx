'use client';
import { useState } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { addLiquidity, removeLiquidity } from '@/lib/raydium';

export default function Liquidity() {
  const { connection } = useConnection();
  const wallet = useWallet();
  const [poolId, setPoolId] = useState('');
  const [mint, setMint] = useState('');
  const [decimals, setDecimals] = useState('9');
  const [amount, setAmount] = useState('');
  const [percent, setPercent] = useState('100');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  async function run(fn: () => Promise<{ txId: string }>) {
    setErr(''); setMsg('');
    if (!wallet.connected) return setErr('Connect your wallet first.');
    if (!poolId) return setErr('Enter the pool ID.');
    setBusy(true);
    try { setMsg('Approve the transaction in your wallet...'); const r = await fn(); setMsg('Done. Transaction: ' + r.txId); }
    catch (e: any) { setErr(e.message || 'Something went wrong.'); setMsg(''); }
    setBusy(false);
  }

  return (
    <>
      <h1>Liquidity</h1>
      <p className="muted">Add or remove liquidity in a Raydium pool you created.</p>
      <div className="card">
        <label>Pool ID</label><input value={poolId} onChange={(e) => setPoolId(e.target.value.trim())} />
      </div>

      <div className="card">
        <h2>Add liquidity</h2>
        <label>Token mint</label><input value={mint} onChange={(e) => setMint(e.target.value.trim())} />
        <div className="row">
          <div><label>Token amount</label><input value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="decimal" /></div>
          <div><label>Decimals</label><input value={decimals} onChange={(e) => setDecimals(e.target.value)} inputMode="numeric" /></div>
        </div>
        <p className="muted">The matching SOL amount is calculated from the pool price.</p>
        <button className="main" disabled={busy || !mint || !amount}
          onClick={() => run(() => addLiquidity(connection, wallet, { poolId, mint, decimals: Number(decimals), tokenAmount: amount }))}>
          Add liquidity
        </button>
      </div>

      <div className="card">
        <h2>Remove liquidity</h2>
        <label>Percent of your liquidity (1 to 100)</label>
        <input value={percent} onChange={(e) => setPercent(e.target.value)} inputMode="numeric" />
        <button className="main" disabled={busy}
          onClick={() => run(() => removeLiquidity(connection, wallet, { poolId, percent: Math.min(100, Math.max(1, Number(percent) || 0)) }))}>
          Remove liquidity
        </button>
      </div>
      {msg && <p className="ok">{msg}</p>}
      {err && <p className="err">{err}</p>}
    </>
  );
}
