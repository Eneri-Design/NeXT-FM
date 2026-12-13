// NeXT FM news feed helper (Cloudflare Worker).
// It reads EWN's RSS feeds and returns a small list the website can show.
// 1. Paste the RSS feed addresses EWN / Primedia gave you into FEEDS below (leave a category empty to skip it).
// 2. Deploy this file as a Cloudflare Worker (see README.txt) and paste the Worker address into NEWS_API in app.js.
const FEEDS = {
  Latest: "",
  Local: "",
  Politics: "",
  World: "",
  Sport: "",
  Business: "",
  Lifestyle: ""
};
const PER_CATEGORY = 10;
const text = (s) => (s || "").replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").trim();
const tag = (x, n) => { const m = x.match(new RegExp("<" + n + "[^>]*>([\\s\\S]*?)</" + n + ">", "i")); return m ? text(m[1]) : ""; };
export function parseRss(xml, category) {
  const items = [];
  for (const m of xml.matchAll(/<item[\s>][\s\S]*?<\/item>/gi)) {
    const x = m[0], title = tag(x, "title"), url = tag(x, "link"), pub = tag(x, "pubDate");
    const date = pub && !isNaN(new Date(pub)) ? new Date(pub).toISOString() : "";
    const img = (x.match(/<(?:media:content|enclosure)[^>]*url="([^"]+)"/i) || [])[1] || "";
    if (!title || !/^https:\/\/(www\.)?ewn\.co\.za\//.test(url)) continue;
    items.push({ category, title, url, date, image: img, breaking: /^\s*breaking\b/i.test(title) || /breaking/i.test(tag(x, "category")) });
    if (items.length >= PER_CATEGORY) break;
  }
  return items;
}
export default {
  async fetch(req, env, ctx) {
    const cache = caches.default, key = new Request(new URL(req.url).origin + "/nextfm-news");
    let res = await cache.match(key);
    if (!res) {
      const all = [];
      await Promise.all(Object.entries(FEEDS).filter(([, u]) => u).map(async ([cat, u]) => {
        try { const r = await fetch(u, { headers: { "user-agent": "NeXT-FM-website" } }); if (r.ok) all.push(...parseRss(await r.text(), cat)); } catch (e) {}
      }));
      const seen = new Set(), items = all.filter((i) => (seen.has(i.url) ? false : seen.add(i.url))).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
      res = new Response(JSON.stringify({ updated: new Date().toISOString(), items }), { headers: { "content-type": "application/json", "access-control-allow-origin": "*", "cache-control": "public, max-age=300" } });
      ctx.waitUntil(cache.put(key, res.clone()));
    }
    return res;
  }
};
