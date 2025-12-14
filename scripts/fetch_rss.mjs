import Parser from "rss-parser";
import fs from "node:fs";
import path from "node:path";

console.log("CWD =", process.cwd());
console.log("SCRIPT =", import.meta.url);

const parser = new Parser({
  headers: { "User-Agent": "vancouver-news/1.0" },
  timeout: 20000,
});

const FEEDS = [
  // ====== 主流新闻 ======
  { url: "https://www.cbc.ca/cmlink/rss-canada-britishcolumbia", city: "BC", category: "News", source: "CBC BC" },
  { url: "https://globalnews.ca/tag/vancouver/feed/", city: "Vancouver", category: "News", source: "Global News Vancouver" },
  { url: "https://globalnews.ca/tag/richmond/feed/", city: "Richmond", category: "News", source: "Global News Richmond" },
  { url: "https://globalnews.ca/tag/surrey/feed/", city: "Surrey", category: "News", source: "Global News Surrey" },
  { url: "https://globalnews.ca/tag/burnaby/feed/", city: "Burnaby", category: "News", source: "Global News Burnaby" },
  { url: "https://globalnews.ca/tag/north-vancouver/feed/", city: "North Shore", category: "News", source: "Global News North Shore" },
  { url: "https://globalnews.ca/tag/new-westminster/feed/", city: "New Westminster", category: "News", source: "Global News New West" },
  { url: "https://globalnews.ca/tag/coquitlam/feed/", city: "Coquitlam", category: "News", source: "Global News Coquitlam" },
  { url: "https://globalnews.ca/tag/langley/feed/", city: "Langley", category: "News", source: "Global News Langley" },
  { url: "https://globalnews.ca/tag/abbotsford/feed/", city: "Abbotsford", category: "News", source: "Global News Abbotsford" },

  // ====== 生活 / 文化 ======
  { url: "https://www.straight.com/rss.xml", city: "Vancouver", category: "Culture", source: "Georgia Straight" },
  { url: "https://thetyee.ca/RSS/", city: "BC", category: "Culture", source: "The Tyee" },

  // ====== 商业 / 地产 ======
  { url: "https://storeys.com/feed/", city: "Vancouver", category: "Business", source: "Storeys" },

  // ====== 天气 / 应急 ======
  { url: "https://weather.gc.ca/rss/city/bc-74_e.xml", city: "Vancouver", category: "Weather", source: "Environment Canada Vancouver" },
  { url: "https://www.emergencyinfobc.gov.bc.ca/feed/", city: "BC", category: "Emergency", source: "EmergencyInfoBC" },

  // ====== Castanet（BC 广域） ======
  { url: "https://www.castanet.net/rss/topheadlines.xml", city: "BC", category: "News", source: "Castanet Top Headlines" },
  { url: "https://www.castanet.net/rss/page-3.xml", city: "BC", category: "News", source: "Castanet BC" },
  { url: "https://www.castanet.net/rss/page-4.xml", city: "Canada", category: "News", source: "Castanet Canada" },
  { url: "https://www.castanet.net/rss/page-6.xml", city: "BC", category: "Business", source: "Castanet Business" },

  // ====== 校园 / 社区媒体 ======
  { url: "https://ubyssey.ca/rss", city: "Vancouver", category: "Community", source: "The Ubyssey" },
  { url: "https://www.citynews1130.com/feed/", city: "Vancouver", category: "News", source: "CityNews Vancouver" },

  // ====== Metro Vancouver 本地 ======
  { url: "https://www.nsnews.com/rss", city: "North Shore", category: "Local", source: "North Shore News" },
  { url: "https://www.burnabynow.com/rss", city: "Burnaby", category: "Local", source: "Burnaby Now" },
  { url: "https://www.richmond-news.com/rss", city: "Richmond", category: "Local", source: "Richmond News" },
  { url: "https://www.delta-optimist.com/rss", city: "Delta", category: "Local", source: "Delta Optimist" },
  { url: "https://www.surreynowleader.com/rss", city: "Surrey", category: "Local", source: "Surrey Now-Leader" },
  { url: "https://www.tricitynews.com/rss", city: "Tri-Cities", category: "Local", source: "Tri-City News" },
  { url: "https://www.mapleridgenews.com/rss", city: "Maple Ridge", category: "Local", source: "Maple Ridge News" },
  { url: "https://www.langleyadvancetimes.com/rss", city: "Langley", category: "Local", source: "Langley Advance Times" },

  // ====== Fraser Valley / Sea-to-Sky ======
  { url: "https://www.squamishchief.com/rss", city: "Squamish", category: "Local", source: "Squamish Chief" },
  { url: "https://www.piquenewsmagazine.com/rss", city: "Whistler", category: "Local", source: "Pique Newsmagazine" },
  { url: "https://www.abbynews.com/rss", city: "Abbotsford", category: "Local", source: "Abbotsford News" },
  { url: "https://www.hopestandard.com/rss", city: "Hope", category: "Local", source: "Hope Standard" },
  { url: "https://www.theprogress.com/rss", city: "Chilliwack", category: "Local", source: "Chilliwack Progress" },
  { url: "https://www.agassizharrisonobserver.com/rss", city: "Agassiz-Harrison", category: "Local", source: "Agassiz Harrison Observer" },

  // ====== 调查 / 公共议题 ======
  { url: "https://pressprogress.ca/feed/", city: "Canada", category: "Investigative", source: "PressProgress" },

  // ====== Reddit（社区热度） ======
  { url: "https://www.reddit.com/r/richmondbc/.rss", city: "Richmond", category: "Reddit", source: "Reddit r/richmondbc" },
  { url: "https://www.reddit.com/r/burnaby/.rss", city: "Burnaby", category: "Reddit", source: "Reddit r/burnaby" },
  { url: "https://www.reddit.com/r/newwest/.rss", city: "New Westminster", category: "Reddit", source: "Reddit r/newwest" },
  { url: "https://www.reddit.com/r/northvancouver/.rss", city: "North Shore", category: "Reddit", source: "Reddit r/northvancouver" },
];
const allItems = [];

console.log("START", new Date().toISOString());
console.log("FEEDS count =", FEEDS.length);

for (const f of FEEDS) {
  console.log("\nFetching:", f.url);

  try {
    const feed = await parser.parseURL(f.url);
    console.log("OK:", f.source || feed.title || f.url, "items:", (feed.items || []).length);

    for (const item of feed.items || []) {
      allItems.push({
        title: item.title || "",
        link: item.link || "",
        pubDate: item.isoDate || item.pubDate || "",

        // 标签字段（B 的核心）
        source: f.source || feed.title || f.url,
        city: f.city || "Unknown",
        category: f.category || "Uncategorized",
        feedUrl: f.url,
      });
    }
  } catch (e) {
    console.log("FAIL:", f.url, String(e?.message || e));
  }
}

// 去重
const map = new Map();
for (const it of allItems) {
  const key = it.link || `${it.source}::${it.title}`;
  if (!map.has(key)) map.set(key, it);
}

const items = Array.from(map.values()).sort((a, b) => {
  const ta = a.pubDate ? Date.parse(a.pubDate) : 0;
  const tb = b.pubDate ? Date.parse(b.pubDate) : 0;
  return tb - ta;
});

const outPath = path.resolve(process.cwd(), "out.json");
fs.writeFileSync(outPath, JSON.stringify({ updatedAt: new Date().toISOString(), items }, null, 2), "utf8");

console.log("\nWROTE:", outPath);
console.log("DONE");