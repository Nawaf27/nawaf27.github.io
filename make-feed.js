// يولّد feed.xml (RSS) من posts.js
// التشغيل: node make-feed.js   — شغّله بعد ما تضيف أو تعدّل مقال

const fs = require("fs");
const vm = require("vm");
const path = require("path");

const SITE = "https://nawaf27.github.io/";
const TITLE = "نواف";
const DESCRIPTION = "هنا محاولة للتدوين.";

const code = fs.readFileSync(path.join(__dirname, "posts.js"), "utf8");
const POSTS = vm.runInNewContext(code + "\n;POSTS");

const esc = s => String(s)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const cdata = s => "<![CDATA[" + String(s).replace(/]]>/g, "]]]]><![CDATA[>") + "]]>";

const items = [...POSTS]
  .sort((a, b) => b.date.localeCompare(a.date))
  .map(p => {
    const link = SITE + "#/post/" + encodeURIComponent(p.id);
    return `    <item>
      <title>${esc(p.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="false">${esc(p.id)}</guid>
      <pubDate>${new Date(p.date + "T12:00:00Z").toUTCString()}</pubDate>
      <description>${cdata(p.content.trim())}</description>
    </item>`;
  }).join("\n");

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${esc(TITLE)}</title>
    <link>${SITE}</link>
    <description>${esc(DESCRIPTION)}</description>
    <language>ar</language>
    <atom:link href="${SITE}feed.xml" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>
`;

fs.writeFileSync(path.join(__dirname, "feed.xml"), xml);
console.log("feed.xml ✓ — " + POSTS.length + " مقال");
