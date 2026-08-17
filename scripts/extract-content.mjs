/**
 * 全站内容提取器
 * 从 https://www.skywardjourney.com 提取产品/集合/页面/博客/政策内容，
 * 写入 server/data/content/<type>/<key>.json，供 Koa 内容 API 提供数据。
 *
 * 用法: node scripts/extract-content.mjs [--limit N] [--only products]
 * 默认全量提取。
 */
import fs from 'node:fs';
import path from 'node:path';

const BASE = 'https://www.skywardjourney.com';
const OUT = path.resolve('server/data/content');
const UA = { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36' };

/* ---------- 工具 ---------- */
async function get(url) {
  const res = await fetch(url, { headers: UA });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return await res.text();
}

function strip(s = '') {
  return s
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&hellip;/g, '…')
    .replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/[ \t]+/g, ' ')
    .split('\n').map((l) => l.trim()).filter(Boolean)
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** meta og: 属性 */
function og(html, prop) {
  return html.match(new RegExp(`<meta[^>]*property=["']${prop}["'][^>]*content=["']([^"']*)["']`, 'i'))?.[1] || '';
}

/** 所有 JSON-LD 块 */
function parseLd(html) {
  const out = [];
  for (const m of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    try { out.push(JSON.parse(m[1])); } catch { /* 忽略坏块 */ }
  }
  return out;
}

/** 页面正文：取 <main> 中「页面内容区」文本（剔除页头导航/页脚） */
function pageBodyText(html) {
  const main = html.match(/<main[\s\S]*?<\/main>/i)?.[0] || '';
  if (!main) return '';
  // 内容区起始：找 <h1> 之后，或第一个非导航 section
  let body = main;
  const h1 = main.match(/<h1[^>]*>[\s\S]*?<\/h1>/i);
  if (h1) body = main.slice(main.indexOf(h1[0]) + h1[0].length);
  // 截掉页脚订阅区
  const foot = body.indexOf('Subscribe to our emails');
  if (foot > 0) body = body.slice(0, foot);
  const txt = strip(body);
  // 去掉残留导航常见词条
  const navTokens = ['Popular Cities', 'Travel By Style', 'City Walk', 'Natural Hiking',
    'Historical & Cultural Exploration', "Shopaholic’s Paradise", 'Delicacy Adventure',
    'Rural Leisure Journey', 'Customization', 'Gallery', 'Log in', 'Cart', 'Search'];
  const lines = txt.split('\n').filter((l) => !navTokens.includes(l.trim()));
  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

function write(type, key, data) {
  const dir = path.join(OUT, type);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${key}.json`), JSON.stringify(data, null, 2));
}

/* ---------- 产品 ---------- */
async function extractProduct(handle, log) {
  const html = await get(`${BASE}/products/${handle}`);
  const ld = parseLd(html).find((d) => d['@type'] === 'ProductGroup' || d['@type'] === 'Product');
  const variants = ld?.hasVariant || (ld?.['@type'] === 'Product' ? [ld] : []);
  const prices = variants.map((v) => parseFloat(v.offers?.price)).filter((n) => !Number.isNaN(n));
  const priceMin = prices.length ? Math.min(...prices) : null;
  const priceMax = prices.length ? Math.max(...prices) : null;
  const images = [...new Set(variants.map((v) => v.image).filter(Boolean))];
  const name = ld?.name || og(html, 'og:title').replace(/\s*[-–|]\s*Skyward Journey.*/i, '') || handle;
  const desc = (ld?.description || og(html, 'og:description') || '').trim();
  const bodyText = pageBodyText(html) || desc;
  const data = {
    handle,
    title: name,
    description: desc.slice(0, 400),
    bodyText,
    price: priceMin,
    compareAtPrice: priceMax && priceMax > priceMin ? priceMax : null,
    images: images.map(assetPath),
    productType: ld?.category || 'Tour',
    collections: [],
    url: `/products/${handle}`,
  };
  write('products', handle, data);
  log(`product ${handle} prices=${priceMin}..${priceMax} images=${images.length} body=${bodyText.length}ch`);
  return data;
}

/** CDN 地址 → 本地 public/images 相对路径（复用已下载资源） */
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

function decodeEntities(s = '') {
  return s
    .replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ').replace(/&hellip;/g, '…')
    .replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&middot;/g, '·').replace(/&ndash;/g, '–').replace(/&mdash;/g, '—');
}

function assetPath(cdnUrl) {
  if (!cdnUrl) return '';
  // 任意 CDN 路径（/files/ 或 /collections/…）取文件名，优先本地已下载资源
  const m = cdnUrl.match(/[^?]*\/([^/?#]+\.(?:jpe?g|png|webp|gif|svg|avif))([?#].*)?$/i);
  const basename = m ? decodeURIComponent(m[1]) : '';
  if (basename && (imageIndex.has(basename) || imageIndex.has(basename.toLowerCase()))) {
    return imageIndex.get(basename) || imageIndex.get(basename.toLowerCase());
  }
  // 未本地化：归一化协议为 https 保留远程直链
  return decodeEntities(cdnUrl).replace(/^http:\/\//i, 'https://');
}

/* ---------- 集合 ---------- */
async function extractCollection(handle, log, productMap) {
  const html = await get(`${BASE}/collections/${handle}`);
  const links = [...new Set([...html.matchAll(/href="\/products\/([^"?]+)/gi)].map((m) => m[1]))];
  const products = links
    .map((h) => productMap[h])
    .filter(Boolean)
    .map((p) => ({
      handle: p.handle,
      title: p.title,
      price: p.price,
      compareAtPrice: p.compareAtPrice,
      image: p.images[0] || '',
    }));
  const data = {
    handle,
    title: og(html, 'og:title').replace(/\s*[-–|]\s*Skyward Journey.*/i, '') || handle,
    description: og(html, 'og:description') || '',
    image: assetPath(og(html, 'og:image')),
    products,
    url: `/collections/${handle}`,
  };
  write('collections', handle, data);
  log(`collection ${handle} products=${products.length}`);
}

/* ---------- 静态页 ---------- */
async function extractPage(handle, log) {
  const html = await get(`${BASE}/pages/${handle}`);
  const bodyText = pageBodyText(html);
  const data = {
    handle,
    title: og(html, 'og:title').replace(/\s*[-–|]\s*Skyward Journey.*/i, '') || handle,
    bodyText,
    images: [],
    url: `/pages/${handle}`,
  };
  write('pages', handle, data);
  log(`page ${handle} body=${bodyText.length}ch`);
}

/* ---------- 博客 ---------- */
async function extractBlog(blog, title, log) {
  const index = await get(`${BASE}/blogs/${blog}`);
  const postRe = new RegExp(`href="(/blogs/${blog}/[^"?]+)"`, 'gi');
  const posts = [...new Set([...index.matchAll(postRe)].map((m) => m[1]))];
  const postList = [];
  for (const url of posts) {
    try {
      const html = await get(`${BASE}${url}`);
      const ld = parseLd(html).find((d) => (d['@type'] === 'BlogPosting' || d['@type'] === 'Article'));
      const handle = url.split('/').pop();
      const images = ld?.image ? (Array.isArray(ld.image) ? ld.image : [ld.image]) : [];
      const pubRaw = ld?.datePublished || '';
      const post = {
        handle,
        title: ld?.headline || og(html, 'og:title').replace(/\s*[-–|]\s*Skyward Journey.*/i, '') || handle,
        excerpt: (ld?.description || og(html, 'og:description') || '').slice(0, 200),
        bodyText: pageBodyText(html),
        image: assetPath(images[0] || ''),
        publishedAt: pubRaw.slice(0, 10),
      };
      postList.push(post);
      log(`  post ${handle} img=${post.image || '(none)'} body=${post.bodyText.length}ch`);
    } catch (e) {
      log(`  post ${url} FAIL ${e.message}`);
    }
  }
  write('blogs', blog, {
    blog,
    title,
    posts: postList,
    url: `/blogs/${blog}`,
  });
  log(`blog ${blog} posts=${postList.length}`);
}

/* ---------- 政策 ---------- */
async function extractPolicy(name, log) {
  const html = await get(`${BASE}/policies/${name}`);
  const data = {
    name,
    title: og(html, 'og:title').replace(/\s*[-–|]\s*Skyward Journey.*/i, '') || name,
    bodyText: pageBodyText(html),
    url: `/policies/${name}`,
  };
  write('policies', name, data);
  log(`policy ${name} body=${data.bodyText.length}ch`);
}

/* ---------- 主流程 ---------- */
const args = process.argv.slice(2);
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : '';
const limitN = args.includes('--limit') ? Number(args[args.indexOf('--limit') + 1]) : 0;

const log = (msg) => console.log(msg);
let counter = 0;
const throttle = () => {
  counter += 1;
  if (limitN && counter > limitN) { console.log('--limit reached, stop'); process.exit(0); }
};

// 集合清单（来自 output plan）
const collections = [
  'frontpage', 'city-walk', 'chongqing', 'chengdu', 'zhangjiajie', 'natural-hiking',
  'wuhan', 'xian-symphony-of-time', 'historical-cultural-exploration',
  "shopaholic-s-paradise", 'delicacy-adventure', 'rural-leisure-journey',
  'tibet-city-of-faith-and-sunshine', 'xinjiang-eurasias-kaleidoscope',
  'yunnan-chinas-tropical-whisperer', 'all-products',
];

// 静态页清单
const pages = [
  'about-skyward-journey', 'why-travel-with-us', 'faq', 'payment-method', 'contact-us',
  'business-cooperation', 'customization', 'unlock-your-10-day-visa-free-china-journey-in-2025',
  'gallery-wow-time-skytrackers', 'skyward-travel-guide-experts',
  'chongqing-itinerary', 'chengdu-itinerary', 'zhangjiajie-itinerary', 'tibet-itinerary',
  'yunnan-itinerary', 'xian-itinerary', 'wuhan-itinerary', 'xinjiang-itinerary', 'data-sharing-opt-out',
];

const policies = ['privacy-policy', 'shipping-policy', 'terms-of-service', 'refund-policy'];
const blogs = [['travel-tips', 'Travel Tips'], ['company-news', 'Company News']];

// 先提取全部产品（从集合页发现 + 计划清单）
const planProducts = [
  'spice-skyline-5-days-ultimate-chongqing', 'chengdu-tour-1', 'zhangjiajie-1', 'yunnan1',
  'tibet-city-of-faith-and-sunshine', 'customization-private-group',
];

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const productMap = {};

  // 1) 发现产品：抓全部集合页 → 收集 handle
  const handles = new Set(planProducts);
  if (only === '' || only === 'collections') {
    for (const c of collections) {
      try {
        const html = await get(`${BASE}/collections/${c}`);
        for (const m of html.matchAll(/href="\/products\/([^"?]+)/gi)) handles.add(m[1]);
        log(`discover ${c}: ${[...html.matchAll(/href="\/products\/([^"?]+)/gi)].length} links`);
      } catch (e) { log(`discover ${c} FAIL ${e.message}`); }
      throttle();
    }
    log(`total product handles: ${handles.size}`);
  }

  // 2) 提取产品
  if (only === '' || only === 'products') {
    for (const h of handles) {
      try { const p = await extractProduct(h, log); productMap[h] = p; }
      catch (e) { log(`product ${h} FAIL ${e.message}`); }
      throttle();
    }
    // 重新加载已写入的产品到 map（extractProduct 返回 data）
  }

  // 3) 集合
  if (only === '' || only === 'collections') {
    for (const c of collections) {
      try { await extractCollection(c, log, productMap); }
      catch (e) { log(`collection ${c} FAIL ${e.message}`); }
      throttle();
    }
  }

  // 4) 静态页
  if (only === '' || only === 'pages') {
    for (const p of pages) {
      try { await extractPage(p, log); }
      catch (e) { log(`page ${p} FAIL ${e.message}`); }
      throttle();
    }
  }

  // 5) 博客
  if (only === '' || only === 'blogs') {
    for (const [blog, title] of blogs) {
      try { await extractBlog(blog, title, log); }
      catch (e) { log(`blog ${blog} FAIL ${e.message}`); }
      throttle();
    }
  }

  // 6) 政策
  if (only === '' || only === 'policies') {
    for (const p of policies) {
      try { await extractPolicy(p, log); }
      catch (e) { log(`policy ${p} FAIL ${e.message}`); }
      throttle();
    }
  }

  console.log('\nDone. Output:', OUT);
}

main();
