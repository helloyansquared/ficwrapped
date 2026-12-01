// Cloudflare Pages Function: POST /api/license
// Activates or validates a FicWrapped Supporter Pack license key with Dodo Payments' public licence endpoints
// (no API key involved). Only keys issued for our product are accepted, and the customer's
// details in Dodo's answer are not passed on to the browser.
const PRODUCT_ID = "pdt_0NsiSlDsGlc7yRarwQrRL";
const DODO = "https://live.dodopayments.com/licenses/";

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

// Spam guard, in memory only (per isolate): this endpoint is a public proxy to Dodo, so without it a script
// could probe keys or use up the 3 activation slots of a key it has seen.
const WINDOW_MS = 10_000, MAX_PER_WINDOW = 20;
const recent = new Map();
function tooMany(ip, now) {
  const e = recent.get(ip);
  if (!e || now - e.t > WINDOW_MS) { if (recent.size > 5000) recent.clear(); recent.set(ip, { t: now, n: 1 }); return false; }
  e.n += 1;
  return e.n > MAX_PER_WINDOW;
}

// Dodo's public validate endpoint says only {valid: boolean}, so it cannot say which product an instance
// belongs to. Activation does return the product: record the instance in D1 when the site has a DB binding,
// so a key for another Dodo product cannot be validated here later. No record (older activations, no DB
// binding) still validates, which keeps existing buyers working.
async function remember(env, inst) {
  if (!env || !env.DB || !inst) return;
  try {
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS lic_inst (inst TEXT PRIMARY KEY, product TEXT NOT NULL)").run();
    await env.DB.prepare("INSERT OR REPLACE INTO lic_inst (inst, product) VALUES (?1, ?2)").bind(inst, PRODUCT_ID).run();
  } catch (e) { console.log("lic db error", String(e)); }
}
async function productOf(env, inst) {
  if (!env || !env.DB || !inst) return "";
  try {
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS lic_inst (inst TEXT PRIMARY KEY, product TEXT NOT NULL)").run();
    const row = await env.DB.prepare("SELECT product FROM lic_inst WHERE inst = ?1").bind(inst).first();
    return row && row.product ? row.product : "";
  } catch (e) { console.log("lic db error", String(e)); return ""; }
}

export async function onRequestPost({ request, env }) {
  const ip = request.headers.get("cf-connecting-ip") || "";
  if (ip && tooMany(ip, Date.now())) return json({ ok: false, error: "rate_limited" }, 429);

  let input;
  try { input = await request.json(); } catch { return json({ ok: false, error: "bad_request" }, 400); }
  const action = input && input.action;
  const key = typeof input.license_key === "string" ? input.license_key.trim() : "";
  const instance = typeof input.instance_id === "string" ? input.instance_id.trim() : "";
  if (!["activate", "validate"].includes(action) || !key || key.length > 200) return json({ ok: false, error: "bad_request" }, 400);

  const body = action === "activate"
    ? { license_key: key, name: String(input.name || "browser").slice(0, 60) }
    : { license_key: key, ...(instance ? { license_key_instance_id: instance } : {}) };

  let r, data = {};
  try {
    r = await fetch(DODO + action, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    data = await r.json().catch(() => ({}));
  } catch { return json({ ok: false, error: "unreachable" }, 502); }

  if (action === "activate") {
    if (r.status === 404) return json({ ok: false, error: "not_found" }, 404);
    if (r.status === 403) return json({ ok: false, error: "inactive" }, 403);
    if (r.status === 422) return json({ ok: false, error: "limit" }, 422);
    if (!r.ok) return json({ ok: false, error: "failed" }, 502);
    const product = data.product && data.product.product_id;
    if (product !== PRODUCT_ID) return json({ ok: false, error: "wrong_product" }, 403);
    await remember(env, data.id);
    return json({ ok: true, id: data.id });
  }
  // validate
  if (r.status === 404) return json({ ok: false, error: "not_found" }, 404);
  if (!r.ok) return json({ ok: false, error: "failed" }, 502);
  if (data.valid !== true) return json({ ok: false });
  if (instance) {
    const bound = await productOf(env, instance);
    if (bound && bound !== PRODUCT_ID) return json({ ok: false, error: "wrong_product" }, 403);
  }
  return json({ ok: true });
}

export async function onRequest() {
  return json({ ok: false, error: "method_not_allowed" }, 405);
}
