/**
 * 评价业务逻辑层 (Service)
 * 负责参数校验、默认值与领域规则，不直接接触数据源。
 */
import { findReviews, getReviewStats } from '../model/review.model.js';

const VALID_SORTS = ['newest', 'highest', 'lowest'];

/**
 * 查询评价列表
 * @param {object} query - URL 查询参数
 * @returns 标准化后的列表结果
 */
export async function listReviews(query = {}) {
  const language = typeof query.language === 'string' && query.language ? query.language : null;
  const minRating = query.minRating != null ? Number(query.minRating) : 0;
  const sort = VALID_SORTS.includes(query.sort) ? query.sort : 'newest';
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 9));

  // 评分范围约束：1-5
  const clampedRating = Math.min(5, Math.max(1, minRating || 0));

  const result = await findReviews({
    language,
    minRating: clampedRating,
    sort,
    page,
    limit,
  });

  return {
    code: 0,
    message: 'ok',
    data: {
      items: result.items,
      pagination: {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages,
      },
      summary: await getReviewStats(),
      source: result.source,
    },
  };
}

/** 获取评价统计 */
export async function getSummary() {
  const stats = await getReviewStats();
  return { code: 0, message: 'ok', data: stats };
}
