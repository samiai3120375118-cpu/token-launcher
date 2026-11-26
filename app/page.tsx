'use client';
import { useState } from 'react';
import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import { createToken } from '@/lib/createToken';
import { launchOnRaydium } from '@/lib/raydium';
import { uploadMetadata } from '@/lib/upload';
import { CLUSTER } from '@/lib/config';

export default function Create() {
  const { connection } = useConnection();
  const wallet = useWallet();
  const [f, setF] = useState({ name: '', symbol: '', description: '', decimals: '9', supply: '1000000000' });
  const [file, setFile] = useState<File | null>(null);
  const [revokeMint, setRevokeMint] = useState(true);
  const [revokeFreeze, setRevokeFreeze] = useState(true);
  const [mint, setMint] = useState('');
  const [pool, setPool] = useState({ tokenAmount: '', solAmount: '' });
  const [poolId, setPoolId] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const set = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value });

  async function onCreate() {
    setErr(''); setMsg('');
    if (!wallet.connected) return setErr('Connect your wallet first.');
    if (!f.name.trim() || !f.symbol.trim()) return setErr('Enter a name and a symbol.');
    setBusy(true);
    try {
      setMsg('Uploading image and metadata...');
      const uri = await uploadMetadata({ file, name: f.name, symbol: f.symbol, description: f.description });
      setMsg('Approve the transaction in your wallet...');
      const r = await createToken(connection, wallet, {
        name: f.name.trim(), symbol: f.symbol.trim().toUpperCase(), uri,
        decimals: Number(f.decimals), supply: Number(f.supply), revokeMint, revokeFreeze,
      });
      setMint(r.mint); setMsg('Token created.');
    } catch (e: any) { setErr(e.message || 'Something went wrong.'); setMsg(''); }
    setBusy(false);
  }

  async function onLaunch() {
    setErr(''); setMsg('');
    if (!pool.tokenAmount || !pool.solAmount) return setErr('Enter the token and SOL amounts for the pool.');
    setBusy(true);
    try {
      setMsg('Approve the pool transaction in your wallet...');
      const r = await launchOnRaydium(connection, wallet, {
        mint, decimals: Number(f.decimals), tokenAmount: pool.tokenAmount, solAmount: pool.solAmount,
      });
      setPoolId(r.poolId); setMsg('Live on Raydium.');
    } catch (e: any) { setErr(e.message || 'Pool creation failed.'); setMsg(''); }
    setBusy(false);
  }

  return (
    <>
      <h1>Create a token</h1>
      <p className="muted">Platform fee: 0 SOL. You pay only Solana network fees and rent.</p>

      <div className="card">
        <label>Name</label><input value={f.name} onChange={set('name')} maxLength={32} />
        <label>Symbol</label><input value={f.symbol} onChange={set('symbol')} maxLength={10} />
        <label>Description</label><textarea rows={3} value={f.description} onChange={set('description')} />
        <label>Image (PNG or JPG, max 1 MB)</label>
        <input type="file" accept="image/png,image/jpeg" onChange={(e) => setFile(e.target.files?.[0] || null)} />
        <div className="row">
          <div><label>Decimals</label><input value={f.decimals} onChange={set('decimals')} inputMode="numeric" /></div>
          <div><label>Supply</label><input value={f.supply} onChange={set('supply')} inputMode="numeric" /></div>
        </div>
        <label className="check"><input type="checkbox" checked={revokeMint} onChange={(e) => setRevokeMint(e.target.checked)} />Revoke mint authority (no new tokens can ever be made)</label>
        <label className="check"><input type="checkbox" checked={revokeFreeze} onChange={(e) => setRevokeFreeze(e.target.checked)} />Revoke freeze authority (Raydium may reject tokens that can be frozen)</label>
        <button className="main" disabled={busy || !!mint} onClick={onCreate}>Create token</button>
      </div>

      {mint && (
        <div className="card">
          <h2>Launch on Raydium</h2>
          <p className="ok">Mint: {mint}</p>
          <div className="row">
            <div><label>Tokens into pool</label><input value={pool.tokenAmount} onChange={(e) => setPool({ ...pool, tokenAmount: e.target.value })} inputMode="decimal" /></div>
            <div><label>SOL into pool</label><input value={pool.solAmount} onChange={(e) => setPool({ ...pool, solAmount: e.target.value })} inputMode="decimal" /></div>
          </div>
          <p className="muted">The ratio sets the starting price. Raydium and the network charge their own small fees.</p>
          <button className="main" disabled={busy || !!poolId} onClick={onLaunch}>Launch on Raydium</button>
          {poolId && <p className="ok">Pool ID: {poolId}<br />Save this. You need it on the Liquidity page. ({CLUSTER})</p>}
        </div>
      )}
      {msg && <p className="ok">{msg}</p>}
      {err && <p className="err">{err}</p>}
    </>
  );
}
