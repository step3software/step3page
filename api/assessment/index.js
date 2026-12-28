module.exports = async function (context, req) {
  const { handle } = await import('../handler.mjs');
  const { status, body } = await handle(req);
  context.res = { status, headers: { 'Cache-Control': 'no-store', 'Content-Type': 'application/json' }, body: JSON.stringify(body) };
};
