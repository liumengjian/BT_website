/**
 * 补下载首页还原所需的额外图片：
 *  - Travel By Style 分类 banner（client/public/images/travel-by-style/）
 *  - Itineraries 卡 chengdu 主图（client/public/images/itineraries/）
 *  - Judge.me 评价卡用户照片（client/public/images/reviews/）
 * 用法: node scripts/download-extra-images.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const UA = { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' };

async function download(url, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const res = await fetch(url, { headers: UA });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(dest, buf);
  console.log(`OK  ${path.basename(dest)}  (${(buf.length / 1024).toFixed(0)} KB)`);
}

const CDN = 'https://cdn.shopify.com/s/files/1/0632/5075/9778/files';
const JUDGE = 'https://review-images.judge.me/skyward-journey';
const base = path.resolve('client/public/images');

const jobs = [
  // Travel By Style banners
  [`${CDN}/banner_city_walk.webp?v=1761200962`, `${base}/travel-by-style/city_walk.jpg`],
  [`${CDN}/banner_historical_and_culture.webp?v=1761200775`, `${base}/travel-by-style/historical_culture.jpg`],
  [`${CDN}/banner_steamed-chinese-cuisine.jpg?v=1761190378`, `${base}/travel-by-style/delicacy.jpg`],
  [`${CDN}/eaton-center.jpg?v=1753264388`, `${base}/travel-by-style/shopaholic.jpg`],
  [`${CDN}/yunnan-xizhou-ancient-town-farm-_10.jpg?v=1753151527`, `${base}/travel-by-style/rural_leisure.jpg`],
  // Itineraries: chengdu 主图（原站 front 图）
  [`${CDN}/chengdu-jinli-old-street-latern-_8_600x.jpg?v=1761271633`, `${base}/itineraries/chengdu_jinli_latern.jpg`],
  // Judge.me 评价用户照片（Thomas Schmidt / 1 1）
  [`${JUDGE}/1756111563__0__5oli6jdc__0809_2__original.jpg?quality=80&width=480`, `${base}/reviews/review_thomas_schmidt.jpg`],
  [`${JUDGE}/1751621447__0__Ui0YYF5D__Lai_Yat_Kuen__original.jpg?quality=80&width=480`, `${base}/reviews/review_1_1.jpg`],
];

for (const [url, dest] of jobs) {
  try { await download(url, dest); }
  catch (e) { console.log('FAIL', e.message); }
}
console.log('\nDone.');
