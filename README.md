# Token launcher (zero platform fee)

Create an SPL token, launch it on Raydium (CPMM pool), add and remove liquidity.

## Run
1. `npm install`
2. `cp .env.example .env.local` and set `PINATA_JWT` (free account at pinata.cloud)
3. `npm run dev` and open http://localhost:3000
4. Phantom: switch to Devnet, get free SOL from faucet.solana.com

## Before mainnet
- Test every step on devnet.
- Raydium SDK changes often. If a call fails, compare lib/raydium.ts with the official
  demo repo (github.com/raydium-io/raydium-sdk-V2-demo) and pin the SDK version that works.
- Use a Helius or QuickNode RPC on mainnet.
- Set NEXT_PUBLIC_CLUSTER=mainnet only after devnet works. Start with tiny amounts.
- Replace YourBrand with your own name, logo and colours.
