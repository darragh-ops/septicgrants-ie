// node scripts/shoot.mjs <url> <out.png> <width> <height> [full]
import { withPage } from "./cdp.mjs";
const [url, out, w, h, full] = process.argv.slice(2);
await withPage(async ({ send, sleep, writeFileSync }) => {
  const mobile = Number(w) < 600;
  await send("Emulation.setDeviceMetricsOverride", { width: Number(w), height: Number(h), deviceScaleFactor: mobile ? 2 : 1, mobile });
  await send("Page.enable");
  await send("Page.navigate", { url });
  await sleep(3000);
  let clip;
  if (full) {
    await send("Runtime.evaluate", { expression: "(async()=>{for(let y=0;y<document.body.scrollHeight;y+=600){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,100));}window.scrollTo(0,0);await new Promise(r=>setTimeout(r,800));})()", awaitPromise: true });
    const m = await send("Page.getLayoutMetrics");
    clip = { x: 0, y: 0, width: Number(w), height: Math.ceil(m.cssContentSize.height), scale: 1 };
  }
  const shot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: !!full, ...(clip ? { clip } : {}) });
  writeFileSync(out, Buffer.from(shot.data, "base64"));
  console.log("saved", out, clip ? clip.height : h);
});
process.exit(0);
