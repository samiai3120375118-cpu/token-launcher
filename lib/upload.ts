export async function uploadMetadata(p: {
  file: File | null; name: string; symbol: string; description: string;
}): Promise<string> {
  const fd = new FormData();
  if (p.file) fd.append('file', p.file);
  fd.append('name', p.name);
  fd.append('symbol', p.symbol);
  fd.append('description', p.description);
  const res = await fetch('/api/upload', { method: 'POST', body: fd });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Upload failed');
  return data.uri as string;
}
