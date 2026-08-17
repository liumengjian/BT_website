# PopularCities 规范

## 概述
- **目标文件:** `client/src/components/home/PopularCities.jsx`（CSS Module 同名）
- **截图:** `docs/design-references/skywardjourney.com-bc07fd26/root-8a5edab2/desktop-1440-fullpage.png`
- **交互模型:** 静态 + hover（卡片轻微上浮）
- **区块尺寸:** 全宽，约 247px 高（桌面），上方有 section-header

## DOM 结构
```
<section class="section">
  <div class="section-header">     // 顶部标题区
    <h3>POPULAR CITIES</h3>
    <p>To feel the breath of a city</p>
  </div>
  <div class="cities-grid">        // flex 5 列（桌面）
    <a class="city-card">          // 每城
      <img>
      <span>城市名</span>
    </a>
  </div>
  <div class="section-button">     // 底部按钮
    <a class="btn">ALL CITIES</a>
  </div>
</section>
```

## 计算样式（站点风格提取）
- **区块标题 h3:** 大写、粗体、字距 2px、约 24px，居中。副标题 p: 17px，居中，rgba(26,27,24,0.7)
- **城市卡片:** 图片方形（约 240px，object-fit cover），圆角 8px，下方城市名（14px，居中，粗体）。hover 时 transform: translateY(-4px)，transition 0.3s ease，图片 scale(1.03)
- **ALL CITIES 按钮:** 描边胶囊按钮（border 1px solid #1a1b18，圆角 40px，大写，字距 2px，14px），hover 填充黑色白字

## 城市数据（真实）
| 城市 | 图片 | 链接 |
|------|------|------|
| Chongqing | `/images/cities/chongqing_raffles_1.webp` | /collections/chongqing |
| Chengdu | `/images/cities/chengdu_panda_1.webp` | /collections/chengdu |
| Xizang | `/images/cities/xizang_potala_2.jpg` | /collections/tibet-city-of-faith-and-sunshine |
| Zhangjiajie | `/images/cities/zhangjiajie_monkey_1.webp` | /collections/zhangjiajie |
| Yunnan | `/images/cities/yunnan_lijiang_ancient_town_1.jpg` | /collections/yunnan-chinas-tropical-whisperer |

## 响应式
- 桌面(1440): 5 列
- 平板(768): 3 列，gird gap 缩小
- 移动(390): 2 列或 1 列，卡片图片变小
