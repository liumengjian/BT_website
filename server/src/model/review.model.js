/**
 * 评价数据访问层 (Model)
 * 优先查询远程 MySQL `reviews` 表；数据库不可用时自动降级到本地种子 JSON 文件，
 * 保证克隆应用在任何环境下都能运行。
 */
import mysql from 'mysql2/promise';
import fs from 'node:fs';
import { config } from '../config/index.js';

let pool = null;

/** 懒加载创建 MySQL 连接池（单例） */
function getPool() {
  if (!pool) {
    pool = mysql.createPool(config.db);
  }
  return pool;
}

/** 读取本地种子 JSON 作为回退数据源 */
function loadSeedReviews() {
  const raw = fs.readFileSync(config.seedReviewsFile, 'utf-8');
  return JSON.parse(raw);
}

/** 在内存中按筛选条件过滤/排序/分页（JSON 回退路径用） */
function filterInMemory(reviews, { language, minRating, sort, page, limit }) {
  let list = [...reviews];

  if (language) {
    list = list.filter((r) => r.language === language);
  }
  if (minRating) {
    list = list.filter((r) => r.rating >= minRating);
  }

  // 排序：newest 最新 / highest 最高分 / lowest 最低分
  switch (sort) {
    case 'highest':
      list.sort((a, b) => b.rating - a.rating);
      break;
    case 'lowest':
      list.sort((a, b) => a.rating - b.rating);
      break;
    case 'newest':
    default:
      list.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }

  const total = list.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const start = (page - 1) * limit;
  const items = list.slice(start, start + limit);

  return { items, total, totalPages, page, limit };
}

/**
 * 查询评价列表（带筛选/排序/分页）
 * @returns {Promise<{items: Array, total: number, totalPages: number, page: number, limit: number, source: 'mysql'|'json'}>}
 */
export async function findReviews({ language, minRating, sort, page, limit }) {
  // 1) 尝试远程 MySQL
  try {
    const conn = await getPool().getConnection();
    const where = [];
    const params = [];

    if (language) {
      where.push('language = ?');
      params.push(language);
    }
    if (minRating) {
      where.push('rating >= ?');
      params.push(minRating);
    }

    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

    let orderSql = 'ORDER BY date DESC, id DESC';
    if (sort === 'highest') orderSql = 'ORDER BY rating DESC, date DESC';
    if (sort === 'lowest') orderSql = 'ORDER BY rating ASC, date DESC';

    // 总数
    const [[{ total }]] = await conn.query(
      `SELECT COUNT(*) AS total FROM reviews ${whereSql}`,
      params
    );

    const offset = (page - 1) * limit;
    const [rows] = await conn.query(
      `SELECT id, author, content, rating, language, date
       FROM reviews ${whereSql} ${orderSql}
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    conn.release();

    const totalPages = Math.max(1, Math.ceil(total / limit));
    return { items: rows, total, totalPages, page, limit, source: 'mysql' };
  } catch (err) {
    // 2) 数据库不可用 → 降级到本地 JSON
    console.warn('[review.model] MySQL unavailable, falling back to JSON seed:', err.message);
    const seed = loadSeedReviews();
    const result = filterInMemory(seed, { language, minRating, sort, page, limit });
    return { ...result, source: 'json' };
  }
}

/** 获取评价统计（平均分、总数、各评分数量） */
export async function getReviewStats() {
  try {
    const conn = await getPool().getConnection();
    const [[stats]] = await conn.query(
      `SELECT COUNT(*) AS total, COALESCE(AVG(rating), 0) AS avgRating
       FROM reviews`
    );
    const [byRating] = await conn.query(
      `SELECT rating, COUNT(*) AS count FROM reviews GROUP BY rating ORDER BY rating DESC`
    );
    conn.release();
    return {
      total: Number(stats.total),
      avgRating: Number(stats.avgRating).toFixed(2),
      byRating: byRating.map((r) => ({ rating: r.rating, count: Number(r.count) })),
      source: 'mysql',
    };
  } catch (err) {
    const seed = loadSeedReviews();
    const total = seed.length;
    const avg = (seed.reduce((s, r) => s + r.rating, 0) / total).toFixed(2);
    const map = {};
    seed.forEach((r) => { map[r.rating] = (map[r.rating] || 0) + 1; });
    return {
      total,
      avgRating: avg,
      byRating: Object.entries(map).map(([rating, count]) => ({ rating: Number(rating), count })),
      source: 'json',
    };
  }
}
