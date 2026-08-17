/**
 * 集合页（Collection）
 * 根据 URL 中的 :handle 拉取对应集合：头部横幅 + 产品栅格（Dawn 风格）。
 * 数据经 contentApi.get('collections', handle) 从 Koa 后端获取。
 */
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { contentApi } from '../api/client.js';
import styles from './CollectionPage.module.css';
import { asset } from '../utils/asset.js';

/** 价格格式化：499 → $499，1500 → $1,500 */
function formatPrice(value) {
  return `$${Number(value).toLocaleString('en-US')}`;
}

export default function CollectionPage() {
  const { handle } = useParams();

  // 集合数据 / 加载中 / 未找到
  const [collection, setCollection] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let ignore = false; // 防止竞态：切换 handle 时丢弃过期响应

    async function fetchCollection() {
      setLoading(true);
      setNotFound(false);
      try {
        const data = await contentApi.get('collections', handle);
        if (ignore) return;
        if (data) {
          setCollection(data);
        } else {
          setNotFound(true); // 后端返回 null → 集合不存在
        }
      } catch {
        if (!ignore) setNotFound(true); // 请求失败同样视为不存在
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    fetchCollection();
    return () => {
      ignore = true;
    };
  }, [handle]);

  // 加载中
  if (loading) {
    return (
      <div className={styles.page}>
        <p className={styles.message}>加载中…</p>
      </div>
    );
  }

  // 集合不存在
  if (notFound || !collection) {
    return (
      <div className={styles.page}>
        <p className={styles.message}>集合不存在</p>
      </div>
    );
  }

  const { title, description, image, products } = collection;
  const list = products || [];

  return (
    <div className={styles.page}>
      {/* 头部横幅：图片 + 深色遮罩 + 居中文字 */}
      <header className={styles.banner}>
        {image && <img className={styles.bannerImg} src={image} alt={title} />}
        <div className={styles.bannerOverlay}>
          <h1 className={styles.heading}>{title}</h1>
          {description && <p className={styles.desc}>{description}</p>}
          <p className={styles.count}>{list.length} products</p>
        </div>
      </header>

      {/* 产品栅格 */}
      <div className={styles.container}>
        <div className={styles.grid}>
          {list.map((p) => (
            <Link key={p.handle} to={`/products/${p.handle}`} className={styles.card}>
              {/* 方形图容器；无图时显示占位图 */}
              <div className={styles.media}>
                <img
                  className={styles.image}
                  src={asset(p.image || '/images/itineraries/placeholder.webp')}
                  alt={p.title}
                  loading="lazy"
                />
              </div>
              <div className={styles.info}>
                <h3 className={styles.title}>{p.title}</h3>
                <div className={styles.priceRow}>
                  <span className={styles.price}>{formatPrice(p.price)}</span>
                  {/* 划线价仅当高于现价时展示 */}
                  {p.compareAtPrice > p.price && (
                    <s className={styles.compare}>{formatPrice(p.compareAtPrice)}</s>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
        {/* 空集合提示 */}
        {list.length === 0 && <p className={styles.empty}>该集合暂无产品</p>}
      </div>
    </div>
  );
}
