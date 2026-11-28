export const CLUSTER: 'mainnet' | 'devnet' =
  process.env.NEXT_PUBLIC_CLUSTER === 'mainnet' ? 'mainnet' : 'devnet';

export const RPC =
  process.env.NEXT_PUBLIC_RPC ||
  (CLUSTER === 'mainnet' ? 'https://api.mainnet-beta.solana.com' : 'https://api.devnet.solana.com');
