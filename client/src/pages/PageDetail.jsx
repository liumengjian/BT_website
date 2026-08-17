/**
 * 静态详情页（Shopify "pages" 类型）
 * 从后端 Koa 获取页面内容：contentApi.get('pages', handle) → { handle, title, bodyText, images: [] }
 * 未找到或请求失败时显示"页面不存在"并附返回首页链接。
 */
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { contentApi } from '../api/client.js';
import styles from './PageDetail.module.css';

export default function PageDetail() {
  const { handle } = useParams(); // 路由参数：页面 handle

  const [page, setPage] = useState(null); // 页面数据
  const [loading, setLoading] = useState(true); // 是否加载中
  const [notFound, setNotFound] = useState(false); // 页面是否存在

  // 根据 handle 拉取页面内容（handle 变化时重新请求）
  useEffect(() => {
    let cancelled = false; // 防止卸载后 setState
    setLoading(true);
    setNotFound(false);
    setPage(null);

    contentApi
      .get('pages', handle)
      .then((data) => {
        if (cancelled) return;
        if (data) setPage(data);
        else setNotFound(true);
      })
      .catch(() => {
        // 请求失败按"未找到"处理
        if (!cancelled) setNotFound(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [handle]);

  // 加载中占位
  if (loading) {
    return <div className={styles.page}>Loading…</div>;
  }

  // 页面不存在：提示 + 返回首页
  if (notFound || !page) {
    return (
      <div className={styles.page}>
        <header className={styles.pageHeader}>
          <h1 className={styles.heading}>页面不存在</h1>
        </header>
        <div className={styles.container}>
          <div className={styles.notFound}>
            <p>抱歉，您访问的页面不存在或已被移除。</p>
            <Link to="/" className={styles.backHome}>
              返回首页
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { title, bodyText, images = [] } = page;

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <h1 className={styles.heading}>{title}</h1>
      </header>
      <div className={styles.container}>
        <div className={styles.content}>
          {/* 正文按空行分段渲染 */}
          {bodyText.split('\n').filter(Boolean).map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
          {/* 正文内插图 */}
          {images.map((img) => (
            <img key={img} src={img} className={styles.image} alt={title} />
          ))}
        </div>
      </div>
    </div>
  );
}
