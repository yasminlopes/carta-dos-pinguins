export async function POST(request: Request) {
  const { LETTER_NOTICE_KEY: key, LETTER_NOTICE_TOPIC: topic } = process.env;
  if (!key || !topic || (await request.text()) !== key) return new Response(null, { status: 403 });
  const { ok } = await fetch(`https://ntfy.sh/${topic}`, { method: 'POST', body: 'Abriram a carta.' });
  return new Response(null, { status: ok ? 204 : 502 });
}
