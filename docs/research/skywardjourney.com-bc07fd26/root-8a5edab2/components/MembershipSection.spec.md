# MembershipSection 规范（ENJOY CLOUDS* MEMBERSHIP）

## 概述
- **目标文件:** `client/src/components/home/MembershipSection.jsx`（CSS Module 同名）
- **截图:** `docs/design-references/skywardjourney.com-bc07fd26/root-8a5edab2/desktop-1440-fullpage.png`
- **交互模型:** 静态 + 邮箱输入（前端校验，提交显示成功提示）
- **区块尺寸:** 全宽，约 450px 高，带背景图 + 深色遮罩

## DOM 结构
```
<section class="membership">
  <div class="overlay"/>              // 深色遮罩 rgba(26,27,24,0.5)
  <div class="content">               // 居中
    <h3>ENJOY CLOUDS* MEMBERSHIP</h3>
    <p>Subscribe and be a part of Clouds*! Exclusive experience and fun with local friends!</p>
    <form>
      <input type="email" placeholder="Enter your email" />
      <button>Subscribe</button>
    </form>
  </div>
</section>
```

## 计算样式
- **区块:** 背景图 `/images/membership/hands_typing.jpg`，background-size cover，居中，高 450px
- **遮罩:** rgba(26,27,24,0.5) 全铺
- **标题 h3:** 白字 28px 粗体大写字距 2px 居中
- **描述 p:** 白字 17px 居中 rgba(253,253,253,0.9)
- **输入框:** 白色圆角 40px，内边距 14px 24px，宽约 360px，placeholder "Enter your email"
- **提交按钮:** 橙色 #f18c34 圆角 40px 白字大写粗体 14px hover 变深

## 行为
- 提交时校验邮箱格式（正则），成功显示「Thanks for subscribing!」提示，2 秒后消失

## 响应式
- 移动(390): 区块高 350px，输入框全宽，标题 22px
