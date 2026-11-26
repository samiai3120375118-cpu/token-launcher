import BN from 'bn.js';
import { Connection, PublicKey } from '@solana/web3.js';
import { TOKEN_PROGRAM_ID, getAssociatedTokenAddressSync } from '@solana/spl-token';
import {
  CREATE_CPMM_POOL_FEE_ACC, CREATE_CPMM_POOL_PROGRAM, DEVNET_PROGRAM_ID,
  Percent, Raydium, TxVersion, getCpmmPdaAiConfigId,
} from '@raydium-io/raydium-sdk-v2';
import type { WalletContextState } from '@solana/wallet-adapter-react';
import { CLUSTER } from './config';

const WSOL = 'So11111111111111111111111111111111111111112';
const SLIPPAGE = new Percent(1, 100); // 1%

async function load(wallet: WalletContextState, connection: Connection) {
  if (!wallet.publicKey || !wallet.signAllTransactions) {
    throw new Error('Connect a wallet that can sign transactions.');
  }
  return Raydium.load({
    connection, owner: wallet.publicKey,
    signAllTransactions: wallet.signAllTransactions as any,
    cluster: CLUSTER, disableLoadToken: true,
  });
}

// "12.5" -> raw BN using the token's decimals
export function toRaw(v: string, decimals: number) {
  const [i, f = ''] = v.trim().split('.');
  const s = (i + f.padEnd(decimals, '0').slice(0, decimals)).replace(/^0+(?=\d)/, '');
  return new BN(s || '0');
}

export async function launchOnRaydium(
  connection: Connection, wallet: WalletContextState,
  p: { mint: string; decimals: number; tokenAmount: string; solAmount: string },
) {
  const raydium = await load(wallet, connection);
  const devnet = CLUSTER === 'devnet';

  const token = { address: p.mint, programId: TOKEN_PROGRAM_ID.toBase58(), decimals: p.decimals };
  const sol = { address: WSOL, programId: TOKEN_PROGRAM_ID.toBase58(), decimals: 9 };
  const tokenRaw = toRaw(p.tokenAmount, p.decimals);
  const solRaw = toRaw(p.solAmount, 9);

  // Raydium wants mintA < mintB by address
  const tokenFirst = new PublicKey(p.mint).toBuffer().compare(new PublicKey(WSOL).toBuffer()) < 0;
  const [mintA, mintB] = tokenFirst ? [token, sol] : [sol, token];
  const [amountA, amountB] = tokenFirst ? [tokenRaw, solRaw] : [solRaw, tokenRaw];

  const feeConfigs = await raydium.api.getCpmmConfigs();
  if (devnet) {
    feeConfigs.forEach((c: any) => {
      c.id = getCpmmPdaAiConfigId(DEVNET_PROGRAM_ID.CREATE_CPMM_POOL_PROGRAM, c.index).publicKey.toBase58();
    });
  }

  const { execute, extInfo } = await raydium.cpmm.createPool({
    programId: devnet ? DEVNET_PROGRAM_ID.CREATE_CPMM_POOL_PROGRAM : CREATE_CPMM_POOL_PROGRAM,
    poolFeeAccount: devnet ? DEVNET_PROGRAM_ID.CREATE_CPMM_POOL_FEE_ACC : CREATE_CPMM_POOL_FEE_ACC,
    mintA, mintB, mintAAmount: amountA, mintBAmount: amountB,
    startTime: new BN(0), feeConfig: feeConfigs[0],
    associatedOnly: false, ownerInfo: { useSOLBalance: true },
    txVersion: TxVersion.V0,
  });
  const { txId } = await execute({ sendAndConfirm: true });
  return { txId, poolId: extInfo.address.poolId.toString() };
}

export async function addLiquidity(
  connection: Connection, wallet: WalletContextState,
  p: { poolId: string; mint: string; decimals: number; tokenAmount: string },
) {
  const raydium = await load(wallet, connection);
  const { poolInfo, poolKeys } = await raydium.cpmm.getPoolInfoFromRpc(p.poolId);
  const baseIn = poolInfo.mintA.address === p.mint;
  const { execute } = await raydium.cpmm.addLiquidity({
    poolInfo, poolKeys, inputAmount: toRaw(p.tokenAmount, p.decimals),
    baseIn, slippage: SLIPPAGE, config: { bypassAssociatedCheck: false },
    txVersion: TxVersion.V0,
  });
  const { txId } = await execute({ sendAndConfirm: true });
  return { txId };
}

export async function removeLiquidity(
  connection: Connection, wallet: WalletContextState,
  p: { poolId: string; percent: number },
) {
  const raydium = await load(wallet, connection);
  const { poolInfo, poolKeys } = await raydium.cpmm.getPoolInfoFromRpc(p.poolId);
  const lpMint = new PublicKey(poolInfo.lpMint.address);
  const lpAta = getAssociatedTokenAddressSync(lpMint, wallet.publicKey!);
  const bal = await connection.getTokenAccountBalance(lpAta);
  const lpAmount = new BN(bal.value.amount).mul(new BN(Math.round(p.percent))).div(new BN(100));
  if (lpAmount.isZero()) throw new Error('You have no liquidity in this pool.');
  const { execute } = await raydium.cpmm.withdrawLiquidity({
    poolInfo, poolKeys, lpAmount, slippage: SLIPPAGE, txVersion: TxVersion.V0,
  });
  const { txId } = await execute({ sendAndConfirm: true });
  return { txId };
}
