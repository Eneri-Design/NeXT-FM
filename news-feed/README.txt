NeXT FM live news feed: setup (about 15 minutes, free)

What this does
The News page already shows real EWN headlines. This helper keeps them up to date by itself,
by reading EWN's RSS feeds and handing the website a short list (headline, category, date, link).
Every story still opens on ewn.co.za.

You need
1. The RSS feed address for each EWN section (Latest, Local, Politics, World, Sport, Business, Lifestyle).
   Because the station has an arrangement with EWN, ask EWN / Primedia (or whoever set up the 938 news)
   for the "RSS feed addresses" or "news feed" for the station.
2. A free Cloudflare account (dash.cloudflare.com).

Steps
1. Open worker.js and paste each feed address between the quotes in FEEDS. Leave any you do not have empty.
2. In Cloudflare: Workers & Pages > Create > Create Worker. Name it nextfm-news and click Deploy.
3. Click Edit code, delete the sample code, paste in the whole of worker.js, then click Deploy.
4. Copy the Worker address (it looks like https://nextfm-news.YOURNAME.workers.dev).
5. Open app.js, find  const NEWS_API=""  near the top, and paste the address between the quotes. Save and upload app.js.
6. Open the News page. Headlines now update about every 5 minutes. A story whose title starts with
   "Breaking" (or is tagged breaking) also appears in the orange Breaking strip.

If something is wrong
- The page still shows the built-in headlines: the Worker address is wrong or the feeds are empty.
  Open the Worker address in your browser: you should see text starting with {"updated":
- Never put anything private in worker.js: the feed it produces is public.
