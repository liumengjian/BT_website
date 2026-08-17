# ItinerariesSection 规范（SELECTED ITINERARIES）

## 概述
- **目标文件:** `client/src/components/home/ItinerariesSection.jsx`（CSS Module 同名）
- **截图:** `docs/design-references/skywardjourney.com-bc07fd26/root-8a5edab2/desktop-1440-fullpage.png`
- **交互模型:** hover（卡片图片轻微缩放 + 标题变色）
- **区块尺寸:** 全宽，约 1290px 高（桌面）

## DOM 结构
```
<section class="section">
  <div class="section-header">
    <h3>SELECTED ITINERARIES</h3>
    <p>All the highlights, none of the hassle</p>
  </div>
  <div class="itinerary-grid">          // 桌面 3 列
    <a class="product-card" href="/products/:handle">
      <div class="media">
        <img class="main-image">
        <img class="secondary-image">   // 悬停显示第二张图
      </div>
      <div class="info">
        <h5>标题</h5>
        <div class="price">Price</div>
        <div class="price-range">$499 — $799</div>
      </div>
    </a>
  </div>
  <div class="section-button">
    <a class="btn">FIND MORE</a>  → /collections/all-products
  </div>
</section>
```

## 计算样式（提取值）
- **标题 h3:** 大写粗体字距 2px 约 24px 居中；副标题 17px rgba(26,27,24,0.7) 居中
- **卡片:** 标题 17.85px 粗体 #1a1b18；主图方形 object-fit cover（约 400px）；hover 时显示第二张图（opacity 交叉渐变 0.4s），标题变 #f18c34
- **Price:** 13px rgba(26,27,24,0.5) 大写字距；**价格区间:** 17px 粗体 #1a1b18
- **FIND MORE:** 实心黑胶囊按钮 hover 橙色

## 行程数据（真实，来自首页）
| 标题 | 主图 | 次图 | 价格 | 链接 |
|------|------|------|------|------|
| Freely Customized & Fun: Hidden China Journeys 【Your Rules · Authentic Encounters】 | /images/itineraries/picture_wall_Sep_2025.webp | /images/itineraries/guest_photo_wall_1.jpg | $50 — $9,999 | /products/customization-private-group |
| Spice & Skyline: Ultimate Chongqing 【5-Day/Private Tour/2-12 pax】 | /images/itineraries/chongqing_three_natural_bridges_1.jpg | /images/itineraries/chongqing_danzishi_old_street_1.jpg | $499 — $799 | /products/spice-skyline-5-days-ultimate-chongqing |
| Chengdu Odyssey: Photo Pilgrimage 【4-Day/Photography Private Tour/4-12 pax】 | /images/itineraries/chengdu_IFS_2.webp | /images/itineraries/chengdu_jinli_old_street.webp | $549 — $699 | /products/chengdu-tour-1 |
| Peaks & Secrets: Zhangjiajie Fairyland【4-Day/Private Tour/2-12 pax】 | /images/itineraries/zhangjiajie_mountain_road_1.jpg | /images/itineraries/zhangjiajie_tianmen_cave_1.jpg | $499 — $699 | /products/zhangjiajie-1 |
| Poetic Journey in Western Yunnan【8-Day/Shared Group Tour/2-12 pax】 | /images/itineraries/yunnan_pudacuo_national_park_1.jpg | /images/itineraries/yunnan_dukezong_ancient_town_2.jpg | $50 — $1,499 | /products/yunnan1 |

## 响应式
- 桌面(1440): 3 列；平板(768): 2 列；移动(390): 1 列
