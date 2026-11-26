export const CLUSTER: 'mainnet' | 'devnet' =
  process.env.NEXT_PUBLIC_CLUSTER === 'mainnet' ? 'mainnet' : 'devnet';

export const RPC =
  process.env.NEXT_PUBLIC_RPC ||
  (CLUSTER === 'mainnet' ? 'https://api.mainnet-beta.solana.com' : 'https://api.devnet.solana.com');

// Platform fee. Zero: no fee transfer instruction is added anywhere in this project.
export const PLATFORM_FEE_SOL = 0;
