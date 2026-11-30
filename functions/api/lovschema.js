export async function onRequestGet({ env }) {
  const row = await env.DB.prepare("SELECT data FROM lov_state WHERE id = 1").first();
  if (!row) return Response.json({ state: null });
  try { return Response.json({ state: JSON.parse(row.data) }); }
  catch { return new Response("Ogiltig sparad data", { status: 500 }); }
}
export async function onRequestPut({ request, env }) {
  let body;
  try { body = await request.json(); } catch { return new Response("Ogiltig JSON", { status: 400 }); }
  if (!body?.state || !Array.isArray(body.state.plans) || !Array.isArray(body.state.activities)) return new Response("Ogiltigt schemaformat", { status: 400 });
  const data = JSON.stringify(body.state);
  if (data.length > 750000) return new Response("Schemat är för stort", { status: 413 });
  await env.DB.prepare("INSERT INTO lov_state (id, data, updated_at) VALUES (1, ?, CURRENT_TIMESTAMP) ON CONFLICT(id) DO UPDATE SET data = excluded.data, updated_at = CURRENT_TIMESTAMP").bind(data).run();
  return Response.json({ ok: true });
}