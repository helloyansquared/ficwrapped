// /api/remind: "Email me when AO3 Wrapped 2027 opens". Stores one email address, the edition it asked
// for and the date, in the D1 table `remind` (same database as /api/hit, bound as DB). Nothing else:
// no History, no AO3 username, no IP. The list is used once, for that single email, then deleted
// (at the latest 2028-01-31, as the privacy page says).
const MAX_PER_WINDOW = 5, WINDOW_MS = 60_000;
const recent = new Map();   // ip -> { t, n }, in memory only, never written anywhere
function tooMany(ip, now) {
  const e = recent.get(ip);
  if (!e || now - e.t > WINDOW_MS) { if (recent.size > 5000) recent.clear(); recent.set(ip, { t: now, n: 1 }); return false; }
  e.n += 1;
  return e.n > MAX_PER_WINDOW;
}
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });
// Deliberately simple: one @, a dot in the domain, no spaces, at most 254 characters.
const EMAIL = /^[^\s@<>()"',;:]{1,64}@[A-Za-z0-9.-]{1,185}\.[A-Za-z]{2,24}$/;

export async function onRequestPost({ request, env }) {
  const url = new URL(request.url);
  const origin = request.headers.get("origin");
  if (origin) { try { if (new URL(origin).hostname !== url.hostname) return json({ ok: false }, 403); } catch { return json({ ok: false }, 403); } }
  if (Number(request.headers.get("content-length") || 0) > 1000) return json({ ok: false }, 413);
  const ip = request.headers.get("cf-connecting-ip") || "";
  if (ip && tooMany(ip, Date.now())) return json({ ok: false, error: "Too many tries. Wait a minute." }, 429);
  let d;
  try { d = JSON.parse(await request.text()); } catch { return json({ ok: false }, 400); }
  if (!d || typeof d !== "object") return json({ ok: false }, 400);
  if (d.website) return json({ ok: true });   // honeypot filled in: a bot; pretend it worked
  const email = String(d.email || "").trim().toLowerCase();
  if (email.length > 254 || !EMAIL.test(email)) return json({ ok: false, error: "That doesn't look like an email address." }, 400);
  const edition = d.edition === "writer" ? "writer" : "reader";
  if (!env.DB) { console.log("remind (no DB)", edition); return json({ ok: true }); }
  try {
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS remind (email TEXT PRIMARY KEY, site TEXT NOT NULL, edition TEXT, ts INTEGER NOT NULL DEFAULT (unixepoch()))").run();
    await env.DB.prepare("INSERT INTO remind (email, site, edition) VALUES (?, ?, ?) ON CONFLICT(email) DO NOTHING")
      .bind(email, url.hostname.replace(/^www\./, ""), edition).run();
  } catch (e) {
    console.log("remind d1 error", String(e));
    return json({ ok: false, error: "Couldn't save it just now. Please try again later." }, 500);
  }
  return json({ ok: true });
}

export const onRequestGet = () => new Response("POST only", { status: 405 });
