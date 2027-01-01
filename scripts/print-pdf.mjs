// node scripts/print-pdf.mjs <file.html> <out.pdf>
import { resolve } from "node:path";
import { withPage } from "./cdp.mjs";
const [src, out] = process.argv.slice(2);
await withPage(async ({ send, sleep, writeFileSync }) => {
  await send("Page.enable");
  await send("Page.navigate", { url: "file://" + resolve(src) });
  await sleep(2000);
  await send("Runtime.evaluate", { expression: "document.fonts.ready.then(()=>true)", awaitPromise: true });
  const pdf = await send("Page.printToPDF", { printBackground: true, preferCSSPageSize: true, displayHeaderFooter: false, marginTop: 0, marginBottom: 0, marginLeft: 0, marginRight: 0 });
  writeFileSync(out, Buffer.from(pdf.data, "base64"));
  console.log("saved", out);
});
process.exit(0);
