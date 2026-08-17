/**
 * 博客索引页（某 blog 下的文章列表）
 * 路由：/blogs/:blog（如 /blogs/travel-tips）
 * 从后端 Koa 经 contentApi 获取博客数据，展示标题、描述与文章卡片列表。
 */
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { contentApi } from '../api/client.js';
import styles from './BlogIndexPage.module.css';

/** 月份简写表，用于把 '2026-08-01' 格式化为 'Aug 2026' */
const MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

/**
 * 格式化日期：'2026-08-01' → 'Aug 2026'
 * 直接按 '-' 拆分，避免 Date 解析导致的时区偏移。
 */
function formatDate(publishedAt) {
  if (!publishedAt) return '';
  const [year, month] = String(publishedAt).split('-');
  return `${MONTHS[Number(month) - 1] || ''} ${year}`.trim();
}

export default function BlogIndexPage() {
  const { blog } = useParams(); // URL 参数：博客 key（如 travel-tips）

  // 数据状态：data 博客数据 / loading 加载中 / error 请求失败
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false; // 防止卸载后仍 setState
    setLoading(true);
    setError(null);

    contentApi
      .get('blogs', blog)
      .then((res) => {
        if (!cancelled) setData(res || null); // 未找到时后端返回 null
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || '加载失败');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [blog]);

  // 加载中
  if (loading) {
    return (
      <div className={styles.page}>
        <p className={styles.empty}>加载中…</p>
      </div>
    );
  }

  // 请求失败或未找到该博客
  if (error || !data) {
    return (
      <div className={styles.page}>
        <header className={styles.pageHeader}>
          <h1 className={styles.heading}>该博客不存在</h1>
        </header>
        <div className={styles.container}>
          <p className={styles.empty}>{error || '请检查链接是否正确。'}</p>
        </div>
      </div>
    );
  }

  // 解构博客数据
  const { title, description, posts } = data;

  return (
    <div className={styles.page}>
      {/* 页头：标题 + 描述 + 文章数 */}
      <header className={styles.pageHeader}>
        <h1 className={styles.heading}>{title}</h1>
        {description && <p className={styles.desc}>{description}</p>}
        <p className={styles.count}>{posts.length} articles</p>
      </header>

      {/* 文章列表 */}
      <div className={styles.container}>
        <div className={styles.list}>
          {posts.map((post) => (
            <Link
              key={post.handle}
              to={`/blogs/${blog}/${post.handle}`}
              className={styles.card}
            >
              {post.image && (
                <div className={styles.media}>
                  <img src={post.image} alt={post.title} loading="lazy" />
                </div>
              )}
              <div className={styles.info}>
                <span className={styles.date}>{formatDate(post.publishedAt)}</span>
                <h3 className={styles.title}>{post.title}</h3>
                {post.excerpt && <p className={styles.excerpt}>{post.excerpt}</p>}
                <span className={styles.readMore}>READ MORE →</span>
              </div>
            </Link>
          ))}
        </div>

        {/* 空列表提示 */}
        {posts.length === 0 && <p className={styles.empty}>暂无文章</p>}
      </div>
    </div>
  );
}
