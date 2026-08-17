/**
 * 全部集合索引页（Collections Index）
 * 路由：/collections
 * 从后端 Koa 经 contentApi.list('collections') 获取全部集合（以城市为主），
 * 以图片卡片网格展示，点击卡片跳转对应集合页 /collections/:handle。
 */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { contentApi } from '../api/client.js';
import styles from './CollectionsIndexPage.module.css';
import { asset } from '../utils/asset.js';

export default function CollectionsIndexPage() {
  // 集合列表 / 加载中 / 请求失败
  const [collections, setCollections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false; // 防止卸载后仍 setState

    setLoading(true);
    setError(null);

    contentApi
      .list('collections')
      .then((res) => {
        if (!cancelled) setCollections(Array.isArray(res) ? res : []); // 兜底为非数组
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
  }, []);

  // 加载中
  if (loading) {
    return (
      <div className={styles.page}>
        <p className={styles.empty}>加载中…</p>
      </div>
    );
  }

  // 请求失败
  if (error) {
    return (
      <div className={styles.page}>
        <header className={styles.pageHeader}>
          <h1 className={styles.heading}>ALL CITIES</h1>
          <p className={styles.sub}>To feel the breath of a city</p>
        </header>
        <div className={styles.container}>
          <p className={styles.empty}>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      {/* 页头：标题 + 副标题 */}
      <header className={styles.pageHeader}>
        <h1 className={styles.heading}>ALL CITIES</h1>
        <p className={styles.sub}>To feel the breath of a city</p>
      </header>

      {/* 集合卡片网格 */}
      <div className={styles.container}>
        <div className={styles.grid}>
          {collections.map((c) => (
            <Link key={c.handle} to={`/collections/${c.handle}`} className={styles.card}>
              <div className={styles.media}>
                {/* 无图时使用占位图 */}
                <img
                  src={asset(c.image || '/images/itineraries/placeholder.webp')}
                  alt={c.title}
                  loading="lazy"
                />
                {/* 深色遮罩 */}
                <div className={styles.overlay} />
              </div>
              <div className={styles.info}>
                <h3 className={styles.title}>{c.title}</h3>
                <span className={styles.count}>{c.products?.length || 0} tours</span>
              </div>
            </Link>
          ))}
        </div>

        {/* 空集合提示 */}
        {collections.length === 0 && <p className={styles.empty}>暂无集合</p>}
      </div>
    </div>
  );
}
