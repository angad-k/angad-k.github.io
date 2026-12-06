// Writes the latest posts from the Substack feed to _data/substack.json, which index.md lists.
// Run daily by .github/workflows/substack.yml; also fine to run locally (Node 18+, no dependencies).
// The feed sends no CORS headers, so the page can't fetch it in the browser.
import { readFile, writeFile } from "node:fs/promises";

const FEED = "https://kambli.substack.com/feed";
const OUT = new URL("../_data/substack.json", import.meta.url);
const MAX_POSTS = 5;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const decode = (text) =>
  text
    .replace(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/, "$1")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&amp;/g, "&")
    .trim();
const field = (xml, name) => {
  const match = xml.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`));
  return match ? decode(match[1]) : "";
};

let xml;
try {
  const response = await fetch(FEED, { headers: { "User-Agent": "Mozilla/5.0 (compatible; feed-refresher)" } });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  xml = await response.text();
} catch (error) {
  // Keep the current list rather than failing the scheduled run.
  console.log(`::warning::Could not fetch ${FEED} (${error.message}); keeping the current list.`);
  process.exit(0);
}

const posts = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)]
  .map(([, item]) => {
    const date = new Date(field(item, "pubDate"));
    if (Number.isNaN(date.getTime())) return null;
    return {
      title: field(item, "title"),
      url: field(item, "link"),
      date: date.toISOString().slice(0, 10),
      display_date: `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`,
    };
  })
  .filter((post) => post && post.title && post.url)
  .slice(0, MAX_POSTS);

if (posts.length === 0) {
  console.log("::warning::The feed had no posts; keeping the current list.");
  process.exit(0);
}

const json = `${JSON.stringify({ source: FEED, posts }, null, 2)}\n`;
const current = await readFile(OUT, "utf8").catch(() => "");
if (json === current) {
  console.log("No new posts.");
} else {
  await writeFile(OUT, json);
  console.log(`Wrote ${posts.length} posts to _data/substack.json.`);
}
