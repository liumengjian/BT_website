# CoreValues 规范（WHY TRAVEL WITH SKYWARD?）

## 概述
- **目标文件:** `client/src/components/home/CoreValues.jsx`（CSS Module 同名）
- **截图:** `docs/design-references/skywardjourney.com-bc07fd26/root-8a5edab2/desktop-1440-fullpage.png`
- **交互模型:** 静态 + FIND MORE 链接 hover
- **区块尺寸:** 全宽，约 424px 高，灰白底

## DOM 结构
```
<section class="section">       // bg: #f9fafb 浅灰
  <div class="section-header">
    <h3>WHY TRAVEL WITH SKYWARD?</h3>
    <p>Backed by over 30 years of industry expertise from our parent company, our team
       has served 1 million global travelers, mastering the diverse demands and quality
       standards of international tourism.</p>
  </div>
  <div class="section-button">
    <a class="btn">FIND MORE</a>  → /pages/why-travel-with-us
  </div>
</section>
```

## 计算样式
- **区块:** 浅灰背景 #f9fafb，内边距上下约 80px，文字居中
- **标题 h3:** 大写、粗体、字距 2px、约 26px、#1a1b18
- **描述 p:** 约 18px，行高 1.7，最大宽约 700px，居中，color rgba(26,27,24,0.85)
- **FIND MORE 按钮:** 实心黑胶囊按钮（bg #1a1b18，白字，圆角 40px，大写字距 2px，14px，高 48px），hover 变橙色 #f18c34

## 响应式
- 移动(390): 内边距缩小至 40px，标题 20px，描述 16px
