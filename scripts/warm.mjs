// Opens every page and photo once after a deploy (and every 6 hours), so customers always get the ready copy.
const BASE = process.env.SITE || "https://www.kbchrono.com";
const { pages, imgs } = await (await fetch(BASE + "/api/warm-list")).json();
const en = pages.filter((p) => p.startsWith("/en"));
const list = [...en, ...imgs, ...pages.filter((p) => !p.startsWith("/en"))];
let i = 0, ok = 0, bad = 0;
await Promise.all(
  Array.from({ length: 12 }, async () => {
    while (i < list.length) {
      const u = list[i++];
      try {
        const r = await fetch(BASE + u, { headers: { "user-agent": "kbchrono-warmup" } });
        await r.arrayBuffer();
        r.ok ? ok++ : bad++;
      } catch {
        bad++;
      }
    }
  })
);
console.log(`warmed ${ok}, failed ${bad}, of ${list.length}`);
