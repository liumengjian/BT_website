/**
 * 评价控制器 (Controller)
 * 解析 HTTP 请求，调用业务层，组装响应。
 */
import { listReviews, getSummary } from '../service/review.service.js';

/** GET /api/reviews?language=&minRating=&sort=&page=&limit= */
export async function getReviews(ctx) {
  const result = await listReviews(ctx.query);
  ctx.body = result;
}

/** GET /api/reviews/summary */
export async function getReviewsSummary(ctx) {
  ctx.body = await getSummary();
}
