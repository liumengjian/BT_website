/**
 * 博客文章详情页
 * 路由：/blogs/:blog/:handle
 * 数据：经 contentApi.get('blogs', blog) 获取整站博客数据，
 *       再用 handle 从 posts 中定位当前文章。
 */
import { Link, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { contentApi } from '../api/client.js';
import styles from './ArticlePage.module.css';

/** 月份简称映射，用于日期格式化 */
const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

/**
 * 日期格式化：'2026-08-01' → 'Aug 2026'
 * 仅取年月部分。
 */
function formatDate(dateStr) {
  if (!dateStr) return '';
  const [year, month] = String(dateStr).split('-');
  const label = MONTHS[Number(month) - 1];
  return `${label} ${year}`;
}

export default function ArticlePage() {
  const { blog, handle } = useParams();

  // 加载状态：null 加载中，true 未找到，false 已就绪
  const [blogData, setBlogData] = useState(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true; // 防止卸载后 setState

    contentApi
      .get('blogs', blog)
      .then((data) => {
        if (!active) return;
        // 博客或文章不存在 → 显示"文章不存在"
        const post = data?.posts?.find((p) => p.handle === handle);
        if (!post) {
          setNotFound(true);
          return;
        }
        setBlogData({ ...data, post });
      })
      .catch(() => {
        // 请求失败同样视为未找到
        if (active) setNotFound(true);
      });

    return () => {
      active = false;
    };
  }, [blog, handle]);

  // 未找到 → 提示文案
  if (notFound) {
    return (
      <div className={styles.page}>
        <div className={`${styles.container} ${styles.narrow}`}>
          <p className={styles.title}>文章不存在</p>
        </div>
      </div>
    );
  }

  // 加载中
  if (!blogData) return null;

  const { post, title: blogTitle } = blogData;

  return (
    <div className={styles.page}>
      <div className={`${styles.container} ${styles.narrow}`}>
        {/* 发布日期 */}
        <p className={styles.date}>{formatDate(post.publishedAt)}</p>

        {/* 标题 */}
        <h1 className={styles.title}>{post.title}</h1>

        {/* 主图（存在才渲染） */}
        {post.image && <img className={styles.hero} src={post.image} alt={post.title} />}

        {/* 正文：按空行分段 */}
        <div className={styles.content}>
          {post.bodyText
            .split('\n')
            .filter(Boolean)
            .map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
        </div>

        {/* 返回博客列表 */}
        <div className={styles.back}>
          <Link to={`/blogs/${blog}`}>← Back to {blogTitle}</Link>
        </div>
      </div>
    </div>
  );
}
