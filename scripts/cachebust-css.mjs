// Copies the built stylesheet to a content-hashed filename (assets/site.<hash>.css) and points every
// built page at it, so browsers always fetch fresh CSS as soon as the stylesheet changes.
import { readFileSync, writeFileSync, readdirSync, statSync, copyFileSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";
const hash = createHash("sha1").update(readFileSync("dist/assets/site.css")).digest("hex").slice(0, 10);
const hashed = `site.${hash}.css`;
for (const f of readdirSync("dist/assets")) if (/^site\.[a-f0-9]{10}\.css$/.test(f) && f !== hashed) throw new Error("stale hashed css " + f);
copyFileSync("dist/assets/site.css", join("dist/assets", hashed));
const files = [];
(function walk(d) { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (p.endsWith(".html")) files.push(p); } })("dist");
let n = 0;
for (const f of files) {
  const h = readFileSync(f, "utf8");
  const out = h.replace(/(href="[^"]*assets\/)site\.css"/g, `$1${hashed}"`).replace(/(base \+ "assets\/)site\.css"/g, `$1${hashed}"`);
  if (out !== h) { writeFileSync(f, out); n++; }
}
console.log(`stylesheet assets/${hashed} linked in ${n} pages`);
