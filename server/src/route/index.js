/**
 * 路由注册
 * 统一挂载到 /api 前缀下。
 */
import Router from 'koa-router';
import {
  getReviews,
  getReviewsSummary,
} from '../controller/review.controller.js';
import {
  getContentByKey,
  getContentListByType,
  searchContentController,
} from '../controller/content.controller.js';

const apiRouter = new Router({ prefix: '/api' });

// ===== 评价接口 =====
// GET /api/reviews?language=en&minRating=4&sort=highest&page=1&limit=9
apiRouter.get('/reviews', getReviews);

// GET /api/reviews/summary —— 平均分/总数/评分分布
apiRouter.get('/reviews/summary', getReviewsSummary);

// ===== 内容接口（产品/集合/页面/博客/政策） =====
// GET /api/content/products/chongqing 等
apiRouter.get('/content/:type/:key', getContentByKey);

// GET /api/content/products 等
apiRouter.get('/content/:type', getContentListByType);

// ===== 搜索 =====
// GET /api/search?q=chongqing
apiRouter.get('/search', searchContentController);

// ===== 健康检查 =====
apiRouter.get('/health', (ctx) => {
  ctx.body = { code: 0, message: 'ok', data: { uptime: process.uptime() } };
});

export default apiRouter;
