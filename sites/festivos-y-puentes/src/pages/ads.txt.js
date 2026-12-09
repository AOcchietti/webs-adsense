// ads.txt autoriza a Google a vender anuncios en este dominio.
// Se genera con PUBLIC_ADSENSE_CLIENT (ca-pub-XXXXXXXXXXXXXXXX).
export function GET() {
  const client = import.meta.env.PUBLIC_ADSENSE_CLIENT || '';
  const pub = client.replace(/^ca-/, '');
  const body = pub
    ? `google.com, ${pub}, DIRECT, f08c47fec0942fa0\n`
    : '# Pendiente: define PUBLIC_ADSENSE_CLIENT para generar este archivo.\n';
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
