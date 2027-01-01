import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
const dist = "dist";
const files = [];
(function walk(d){ for (const f of readdirSync(d)) { const p = join(d,f); if (statSync(p).isDirectory()) walk(p); else if (p.endsWith(".html")) files.push(p); } })(dist);
let problems = 0;
for (const f of files.sort()) {
  const h = readFileSync(f, "utf8");
  const get = (re) => (h.match(re) || [])[1];
  const title = get(/<title>([^<]*)<\/title>/);
  const desc = get(/<meta name="description" content="([^"]*)"/);
  const canon = get(/<link rel="canonical" href="([^"]*)"/);
  const og = (h.match(/property="og:/g) || []).length;
  const types = [];
  for (const m of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) { try { types.push(JSON.parse(m[1])["@type"]); } catch { types.push("PARSE_ERROR"); problems++; } }
  const missing = [];
  if (!f.endsWith("404.html")) for (const m of h.matchAll(/(?:href|src)="([^"#:]+?)(?:#[^"]*)?"/g)) {
    const u = m[1]; if (!u || u.startsWith("/") || u.startsWith("mailto")) continue;
    let t = resolve(dirname(f), u); if (u.endsWith("/") || existsSync(t) && statSync(t).isDirectory()) t = join(t, "index.html");
    if (!existsSync(t)) missing.push(u);
  }
  if (missing.length) problems++;
  const h1 = (h.match(/<h1/g)||[]).length;
  console.log(f, "|", title?.length, title, "| desc", desc?.length, "|", canon, "| og", og, "| h1", h1, "|", types.join(","), missing.length ? "| MISSING " + [...new Set(missing)].join(" ") : "");
}
console.log("problems", problems);
