import { Connection, Keypair, PublicKey, SystemProgram, Transaction } from '@solana/web3.js';
import {
  AuthorityType, MINT_SIZE, TOKEN_PROGRAM_ID,
  createAssociatedTokenAccountInstruction, createInitializeMintInstruction,
  createMintToInstruction, createSetAuthorityInstruction,
  getAssociatedTokenAddressSync, getMinimumBalanceForRentExemptMint,
} from '@solana/spl-token';
import {
  PROGRAM_ID as METADATA_PROGRAM_ID, createCreateMetadataAccountV3Instruction,
} from '@metaplex-foundation/mpl-token-metadata';
import type { WalletContextState } from '@solana/wallet-adapter-react';

export type CreateParams = {
  name: string; symbol: string; uri: string;
  decimals: number; supply: number;
  revokeMint: boolean; revokeFreeze: boolean;
};

export async function createToken(connection: Connection, wallet: WalletContextState, p: CreateParams) {
  const payer = wallet.publicKey;
  if (!payer) throw new Error('Connect your wallet first.');

  const mint = Keypair.generate();
  const rent = await getMinimumBalanceForRentExemptMint(connection);
  const ata = getAssociatedTokenAddressSync(mint.publicKey, payer);
  const raw = BigInt(Math.floor(p.supply)) * BigInt(10) ** BigInt(p.decimals);
  const [metadata] = PublicKey.findProgramAddressSync(
    [Buffer.from('metadata'), METADATA_PROGRAM_ID.toBuffer(), mint.publicKey.toBuffer()],
    METADATA_PROGRAM_ID,
  );

  // No platform fee instruction here. The user only pays network fees and rent.
  const tx = new Transaction().add(
    SystemProgram.createAccount({
      fromPubkey: payer, newAccountPubkey: mint.publicKey,
      space: MINT_SIZE, lamports: rent, programId: TOKEN_PROGRAM_ID,
    }),
    createInitializeMintInstruction(mint.publicKey, p.decimals, payer, payer),
    createAssociatedTokenAccountInstruction(payer, ata, payer, mint.publicKey),
    createMintToInstruction(mint.publicKey, ata, payer, raw),
    createCreateMetadataAccountV3Instruction(
      { metadata, mint: mint.publicKey, mintAuthority: payer, payer, updateAuthority: payer },
      {
        createMetadataAccountArgsV3: {
          data: {
            name: p.name, symbol: p.symbol, uri: p.uri,
            sellerFeeBasisPoints: 0, creators: null, collection: null, uses: null,
          },
          isMutable: true, collectionDetails: null,
        },
      },
    ),
  );
  if (p.revokeMint) {
    tx.add(createSetAuthorityInstruction(mint.publicKey, payer, AuthorityType.MintTokens, null));
  }
  if (p.revokeFreeze) {
    tx.add(createSetAuthorityInstruction(mint.publicKey, payer, AuthorityType.FreezeAccount, null));
  }

  const latest = await connection.getLatestBlockhash();
  tx.recentBlockhash = latest.blockhash;
  tx.feePayer = payer;
  const sig = await wallet.sendTransaction(tx, connection, { signers: [mint] });
  await connection.confirmTransaction({ signature: sig, ...latest }, 'confirmed');
  return { mint: mint.publicKey.toBase58(), signature: sig };
}
