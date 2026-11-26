import { NextResponse } from 'next/server';

const PIN = 'https://api.pinata.cloud/pinning';
const GATEWAY = 'https://gateway.pinata.cloud/ipfs/';

export async function POST(req: Request) {
  const jwt = process.env.PINATA_JWT;
  if (!jwt) return NextResponse.json({ error: 'PINATA_JWT is not set.' }, { status: 500 });

  const form = await req.formData();
  const file = form.get('file') as File | null;
  const name = String(form.get('name') || '');
  const symbol = String(form.get('symbol') || '');
  const description = String(form.get('description') || '');

  let image = '';
  if (file && file.size > 0) {
    if (file.size > 1_000_000) {
      return NextResponse.json({ error: 'Image is larger than 1 MB.' }, { status: 400 });
    }
    const fd = new FormData();
    fd.append('file', file);
    const r = await fetch(`${PIN}/pinFileToIPFS`, {
      method: 'POST', headers: { Authorization: `Bearer ${jwt}` }, body: fd,
    });
    const j = await r.json();
    if (!r.ok) return NextResponse.json({ error: 'Image upload failed.' }, { status: 502 });
    image = GATEWAY + j.IpfsHash;
  }

  const r2 = await fetch(`${PIN}/pinJSONToIPFS`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${jwt}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ pinataContent: { name, symbol, description, image } }),
  });
  const j2 = await r2.json();
  if (!r2.ok) return NextResponse.json({ error: 'Metadata upload failed.' }, { status: 502 });
  return NextResponse.json({ uri: GATEWAY + j2.IpfsHash });
}
