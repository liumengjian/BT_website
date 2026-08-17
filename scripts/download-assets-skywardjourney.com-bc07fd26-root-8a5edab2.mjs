/**
 * 首页资源下载脚本（site-key: skywardjourney.com-bc07fd26, page-key: root-8a5edab2）
 * 从 Shopify CDN 下载首页所需图片到 client/public/images/<分类>/
 *
 * 用法：node scripts/download-assets-skywardjourney.com-bc07fd26-root-8a5edab2.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, '../client/public/images');

// 资源清单: [来源URL, 目标相对路径]
const ASSETS = [
  // Logo
  ['https://cdn.shopify.com/s/files/1/0632/5075/9778/files/Skyward_Logo.png?v=1751018418', 'logo/Skyward_Logo.png'],

  // Hero 轮播
  ['https://cdn.shopify.com/s/files/1/0632/5075/9778/files/banner_visa_free.webp?v=1760931081', 'hero/banner_visa_free.webp'],
  ['https://cdn.shopify.com/s/files/1/0632/5075/9778/files/fish_latern.webp?v=1760931760', 'hero/fish_latern.webp'],
  ['https://cdn.shopify.com/s/files/1/0632/5075/9778/files/4webp.webp?v=1758078768', 'hero/cyberpunk_skyline.webp'],
  ['https://cdn.shopify.com/s/files/1/0632/5075/9778/files/chongqing_fairy_mountain_2.jpg?v=1761191889', 'hero/chongqing_fairy_mountain_2.jpg'],
  ['https://cdn.shopify.com/s/files/1/0632/5075/9778/files/xizang_potala_3_1200x.jpg?v=1761191153', 'hero/xizang_potala_3.jpg'],

  // 热门城市
  ['https://cdn.shopify.com/s/files/1/0632/5075/9778/files/chongqing_raffles_1_360x.webp?v=1761190203', 'cities/chongqing_raffles_1.webp'],
  ['https://cdn.shopify.com/s/files/1/0632/5075/9778/files/chengdu_panda_1_360x.webp?v=1761190293', 'cities/chengdu_panda_1.webp'],
  ['https://cdn.shopify.com/s/files/1/0632/5075/9778/files/xizang_potala_2_360x.jpg?v=1761191004', 'cities/xizang_potala_2.jpg'],
  ['https://cdn.shopify.com/s/files/1/0632/5075/9778/files/zhangjiajie_monkey_1_360x.webp?v=1761190313', 'cities/zhangjiajie_monkey_1.webp'],
  ['https://cdn.shopify.com/s/files/1/0632/5075/9778/files/yunnan_lijiang_ancient_town_1_360x.jpg?v=1761190529', 'cities/yunnan_lijiang_ancient_town_1.jpg'],

  // 精选行程
  ['https://cdn.shopify.com/s/files/1/0632/5075/9778/files/picture_wall_Sep._2025_WEBP_720x.webp?v=1760602166', 'itineraries/picture_wall_Sep_2025.webp'],
  ['https://cdn.shopify.com/s/files/1/0632/5075/9778/files/guest_photo_wall_1_360x.jpg?v=1760931794', 'itineraries/guest_photo_wall_1.jpg'],
  ['https://cdn.shopify.com/s/files/1/0632/5075/9778/files/chongqing_three_natural_bridges_1_360x.jpg?v=1760932997', 'itineraries/chongqing_three_natural_bridges_1.jpg'],
  ['https://cdn.shopify.com/s/files/1/0632/5075/9778/files/chongqing_danzishi_old_street_1_360x.jpg?v=1760932812', 'itineraries/chongqing_danzishi_old_street_1.jpg'],
  ['https://cdn.shopify.com/s/files/1/0632/5075/9778/files/chengdu-jinli-old-street-latern-_8_360x.jpg?v=1761271633', 'itineraries/chengdu_jinli_old_street.webp'],
  ['https://cdn.shopify.com/s/files/1/0632/5075/9778/files/chengdu_IFS_2_360x.webp?v=1761271633', 'itineraries/chengdu_IFS_2.webp'],
  ['https://cdn.shopify.com/s/files/1/0632/5075/9778/files/zhangjiajie_mountain_road_1_360x.jpg?v=1760942799', 'itineraries/zhangjiajie_mountain_road_1.jpg'],
  ['https://cdn.shopify.com/s/files/1/0632/5075/9778/files/zhangjiajie_tianmen_cave_1_360x.jpg?v=1760942771', 'itineraries/zhangjiajie_tianmen_cave_1.jpg'],
  ['https://cdn.shopify.com/s/files/1/0632/5075/9778/files/yunnan-pudacuo-national-park-_1_360x.jpg?v=1753151498', 'itineraries/yunnan_pudacuo_national_park_1.jpg'],
  ['https://cdn.shopify.com/s/files/1/0632/5075/9778/files/yunnan-dukezong-ancient-town-_2_360x.jpg?v=1753151502', 'itineraries/yunnan_dukezong_ancient_town_2.jpg'],

  // 客户评价照片（Judge.me）
  ['https://review-images.judge.me/skyward-journey/1761789774__2__cKBbXRWq__review_202510_3__original.png?quality=80&width=480', 'reviews/review_ann_k.png'],
  ['https://review-images.judge.me/skyward-journey/1756109145__08132__original.jpg?quality=80&width=480', 'reviews/review_08132.jpg'],
  ['https://review-images.judge.me/skyward-journey/1756110003__1756110008873-08232__original.jpg?quality=80&width=480', 'reviews/review_08232.jpg'],

  // 博客
  ['https://cdn.shopify.com/s/files/1/0632/5075/9778/articles/blog_square_dance_3_600x.webp?v=1783998474', 'blog/blog_square_dance.webp'],
  ['https://cdn.shopify.com/s/files/1/0632/5075/9778/articles/ESIM_5df9f049-eb9a-4596-8a28-e38eb41df7bc_600x.webp?v=1766483537', 'blog/blog_esim.webp'],
  ['https://cdn.shopify.com/s/files/1/0632/5075/9778/articles/wechat_guide_cover_a0429ad6-dfab-4f5e-8f06-b6a6d69b6f2e_600x.webp?v=1762509850', 'blog/blog_wechat_ep01.webp'],
  ['https://cdn.shopify.com/s/files/1/0632/5075/9778/articles/wechat_guide_cover_600x.webp?v=1760429026', 'blog/blog_wechat_ep02.webp'],

  // 会员订阅背景
  ['https://cdn.shopify.com/s/files/1/0632/5075/9778/files/a-pair-of-hands-typing-away.jpg?v=1753264508', 'membership/hands_typing.jpg'],
];

/** 批量并发下载（每批 4 个） */
async function download() {
  let ok = 0, fail = 0;
  const results = [];

  for (let i = 0; i < ASSETS.length; i += 4) {
    const batch = ASSETS.slice(i, i + 4);
    results.push(
      ...(await Promise.all(
        batch.map(async ([url, rel]) => {
          const dest = path.join(OUT_DIR, rel);
          fs.mkdirSync(path.dirname(dest), { recursive: true });
          try {
            const res = await fetch(url, { signal: AbortSignal.timeout(20000) });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const buf = Buffer.from(await res.arrayBuffer());
            fs.writeFileSync(dest, buf);
            ok++;
            console.log(`✓ ${rel} (${(buf.length / 1024).toFixed(0)}KB)`);
          } catch (err) {
            fail++;
            console.error(`✗ ${rel}: ${err.message}`);
          }
        })
      ))
    );
  }
  console.log(`\n完成：成功 ${ok} 个，失败 ${fail} 个`);
}

download();
