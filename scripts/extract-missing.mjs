/**
 * 补全提取：真实页面（sitemap 确认的 handle）+ 索引页未展示的博客文章
 * 用法: node scripts/extract-missing.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const BASE = 'https://www.skywardjourney.com';
const OUT = path.resolve('server/data/content');
const UA = { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' };

async function get(url) {
  const res = await fetch(url, { headers: UA });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return await res.text();
}

function strip(s = '') {
  return s
    .replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/[ \t]+/g, ' ')
    .split('\n').map((l) => l.trim()).filter(Boolean).join('\n')
    .replace(/\n{3,}/g, '\n\n').trim();
}

function og(html, prop) {
  return html.match(new RegExp(`<meta[^>]*property=["']${prop}["'][^>]*content=["']([^"']*)["']`, 'i'))?.[1] || '';
}
function parseLd(html) {
  const out = [];
  for (const m of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    try { out.push(JSON.parse(m[1])); } catch { /* 忽略 */ }
  }
  return out;
}
function pageBodyText(html) {
  const main = html.match(/<main[\s\S]*?<\/main>/i)?.[0] || '';
  if (!main) return '';
  let body = main;
  const h1 = main.match(/<h1[^>]*>[\s\S]*?<\/h1>/i);
  if (h1) body = main.slice(main.indexOf(h1[0]) + h1[0].length);
  const foot = body.indexOf('Subscribe to our emails');
  if (foot > 0) body = body.slice(0, foot);
  const txt = strip(body);
  const navTokens = ['Popular Cities', 'Travel By Style', 'City Walk', 'Natural Hiking',
    'Historical & Cultural Exploration', "Shopaholic’s Paradise", 'Delicacy Adventure',
    'Rural Leisure Journey', 'Customization', 'Gallery', 'Log in', 'Cart', 'Search'];
  return txt.split('\n').filter((l) => !navTokens.includes(l.trim())).join('\n')
    .replace(/\n{3,}/g, '\n\n').trim();
}

// 图片本地化（复用 extract-content.mjs 的 imageIndex 逻辑）
const IMAGES_DIR = path.resolve('client/public/images');
const imageIndex = (() => {
  const map = new Map();
  const walk = (dir) => {
    if (!fs.existsSync(dir)) return;
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) walk(full);
      else if (/\.(jpe?g|png|webp|gif|svg|avif)$/i.test(ent.name)) {
        const rel = path.relative(IMAGES_DIR, full).split(path.sep).join('/');
        if (!map.has(ent.name)) map.set(ent.name, `images/${rel}`);
      }
    }
  };
  walk(IMAGES_DIR);
  return map;
})();
function assetPath(cdnUrl) {
  if (!cdnUrl) return '';
  const m = cdnUrl.match(/[^?]*\/([^/?#]+\.(?:jpe?g|png|webp|gif|svg|avif))([?#].*)?$/i);
  const basename = m ? decodeURIComponent(m[1]) : '';
  if (basename && (imageIndex.has(basename) || imageIndex.has(basename.toLowerCase()))) {
    return imageIndex.get(basename) || imageIndex.get(basename.toLowerCase());
  }
  return cdnUrl.replace(/^http:\/\//i, 'https://');
}

function write(type, key, data) {
  const dir = path.join(OUT, type);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${key}.json`), JSON.stringify(data, null, 2));
}

async function extractPage(handle) {
  const html = await get(`${BASE}/pages/${handle}`);
  write('pages', handle, {
    handle,
    title: og(html, 'og:title').replace(/\s*[-–|]\s*Skyward Journey.*/i, '') || handle,
    bodyText: pageBodyText(html),
    images: [],
    url: `/pages/${handle}`,
  });
  console.log('page', handle, 'OK');
}

// 索引页未展示的博客文章（含 emoji 编码 URL）
const EXTRA_POSTS = [
  '/blogs/travel-tips/a-cultural-shock-adventure-in-china-a-foreigners-perspective',
  '/blogs/travel-tips/%E2%9C%A8-free-china-stopover-explore-natural-wonderlands-popular-cities-for-10-day-visa-free-%E2%9C%A8',
];

async function addBlogPosts(blog, urls) {
  const blogFile = path.join(OUT, 'blogs', `${blog}.json`);
  if (!fs.existsSync(blogFile)) { console.log('blog file missing:', blogFile); return; }
  const data = JSON.parse(fs.readFileSync(blogFile, 'utf-8'));
  for (const u of urls) {
    try {
      const html = await get(`${BASE}${u}`);
      const ld = parseLd(html).find((d) => (d['@type'] === 'BlogPosting' || d['@type'] === 'Article'));
      const rawHandle = decodeURIComponent(u.split('/').pop());
      const handle = rawHandle.replace(/[^\w-]+/g, '-').replace(/^-+|-+$/g, ''); // 去 emoji/特殊字符
      if (data.posts.some((p) => p.handle === handle)) { console.log('  skip dup', handle); continue; }
      const images = ld?.image ? (Array.isArray(ld.image) ? ld.image : [ld.image]) : [];
      data.posts.push({
        handle,
        title: ld?.headline || og(html, 'og:title').replace(/\s*[-–|]\s*Skyward Journey.*/i, '') || handle,
        excerpt: (ld?.description || og(html, 'og:description') || '').slice(0, 200),
        bodyText: pageBodyText(html),
        image: assetPath(images[0] || ''),
        publishedAt: (ld?.datePublished || '').slice(0, 10),
      });
      console.log('  post added:', handle);
    } catch (e) { console.log('  post FAIL', u, e.message); }
  }
  write('blogs', blog, data);
  console.log('blog', blog, 'posts=', data.posts.length);
}

// 真实 itinerary / gallery 页面（sitemap 确认）
const REAL_PAGES = [
  'gallery-wow-time-of-scenic-spots',
  'sky-zjj-04001-zhangjiajie-itinerary',
  'sky-xz-08001-itinerary-map',
  'sky-cd-04001-itinerary-map',
  'sky-yn-08001-yunnan-itinerary-map',
  'sky-cq-01002-chongqing-itinerary',
  'sky-cqcd-05002-chongqing-chengdu-itineraray',
  'sky-cqwlzjj-05003-itinerary-map',
];

for (const h of REAL_PAGES) {
  try { await extractPage(h); }
  catch (e) { console.log('page', h, 'FAIL', e.message); }
}
await addBlogPosts('travel-tips', EXTRA_POSTS);
console.log('\nDone.');
