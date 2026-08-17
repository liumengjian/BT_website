/**
 * Home 首页 - 客户评价区块（还原原网址 Judge.me 垂直轮播）
 * 去掉筛选/分页：从后端拉取全部评价，做成自动向上滚动的竖向轮播（3 张可见）。
 * 卡片 = 左缩略图（有配图用图，无图用占位）+ 右侧浅灰面板（星级/作者/正文/语言/日期）。
 */
import { useEffect, useRef, useState } from 'react';
import { reviewApi } from '../../api/client.js';
import { StarRating } from '../ui/icons.jsx';
import styles from './ReviewsSection.module.css';
import { asset } from '../../utils/asset.js';

// 语言徽标文字映射（大写/本地化展示）
const LANG_LABELS = {
  en: 'ENGLISH',
  it: 'ITALIANO',
  de: 'DEUTSCH',
  zh: '中文',
  ms: 'BAHASA MELAYU',
};

// 部分评价有原站配图（按作者名映射）；其余用占位
const REVIEW_IMAGES = {
  'Ann K': asset('/images/reviews/review_ann_k.png'),
  'Luca Rossi': asset('/images/reviews/review_08132.jpg'),
  'Marco Bianchi': asset('/images/reviews/review_08232.jpg'),
  'Thomas Schmidt': asset('/images/reviews/review_thomas_schmidt.jpg'),
  '1 1': asset('/images/reviews/review_1_1.jpg'),
};

// 轮播参数（对应原站：卡片 250px 高，容器 750px = 3 张可见）
const ITEM_HEIGHT = 250;
const VISIBLE = 3;
const STEP_MS = 3500;

export default function ReviewsSection() {
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState({ total: 0, avgRating: 0 });
  const [loading, setLoading] = useState(true);
  const trackRef = useRef(null);
  const offsetRef = useRef(0);

  // 拉取全部评价 + 统计
  useEffect(() => {
    let cancelled = false;
    Promise.all([reviewApi.summary(), reviewApi.list({ limit: 100 })])
      .then(([sum, data]) => {
        if (cancelled) return;
        if (sum) setSummary(sum);
        if (data && data.items) setItems(data.items);
      })
      .catch((err) => console.error('加载评价失败:', err))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // 自动竖向滚动：每 STEP_MS 上移一张，到底后无动画回卷到开头
  useEffect(() => {
    if (items.length <= VISIBLE) return;
    const track = trackRef.current;
    const timer = setInterval(() => {
      if (!track) return;
      const maxOffset = (items.length - VISIBLE) * ITEM_HEIGHT;
      let next = offsetRef.current + ITEM_HEIGHT;
      if (next > maxOffset) next = 0;
      offsetRef.current = next;
      if (next === 0) {
        // 回卷：关闭过渡跳到顶，再恢复
        track.style.transition = 'none';
        track.style.transform = 'translateY(0)';
        void track.offsetHeight; // 强制重排，使无过渡生效
        track.style.transition = '';
      } else {
        track.style.transform = `translateY(-${next}px)`;
      }
    }, STEP_MS);
    return () => clearInterval(timer);
  }, [items.length]);

  const verifiedBadge = (
    <svg width="16" height="16" viewBox="0 0 17 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M1.41 0h14.18c.5 0 .91.41.91.91v15.18c0 .5-.41.91-.91.91H1.41A.91.91 0 0 1 .5 16.09V.91C.5.41.91 0 1.41 0zm1.22 8.4 2.2 2.2 4.9-5.2-1.2-1.13-3.75 4-1.02-1.02-1.13 1.15z"
        fill="#3EB2A2"
      />
    </svg>
  );

  return (
    <section className={styles.reviews}>
      {/* 区块头：青绿 chip + 评分 */}
      <div className={styles.header}>
        <div className={styles.chip}>
          <h2 className={styles.chipTitle}>Let customers speak for us</h2>
          <div className={styles.chipMeta}>
            <StarRating rating={summary.avgRating || 0} size={17} color="#108474" />
            <span className={styles.count}>from {summary.total || 0} reviews</span>
            {verifiedBadge}
          </div>
        </div>
      </div>

      {/* 垂直自动滚动轮播 */}
      {loading && <p className={styles.loading}>加载中...</p>}
      {!loading && (
        <div className={styles.carousel}>
          <div className={styles.track} ref={trackRef}>
            {items.map((r, i) => (
              <article className={styles.card} key={r.id ?? r._id ?? i}>
                {/* 左缩略图：有配图用图，无图用占位 */}
                <div className={styles.thumb}>
                  {REVIEW_IMAGES[r.author] ? (
                    <img src={REVIEW_IMAGES[r.author]} alt={`${r.author} 的评价配图`} loading="lazy" />
                  ) : (
                    <div className={styles.thumbFallback}>
                      <StarRating rating={r.rating} size={15} color="#108474" />
                    </div>
                  )}
                </div>

                {/* 右侧内容面板 */}
                <div className={styles.panel}>
                  <div className={styles.panelHead}>
                    <span className={styles.name}>{r.author}</span>
                    <StarRating rating={r.rating} size={17} color="#108474" />
                  </div>
                  <p className={styles.content}>{r.content}</p>
                  <div className={styles.meta}>
                    <span className={styles.lang}>
                      {LANG_LABELS[r.language] || r.language || ''}
                    </span>
                    <span className={styles.date}>{(r.date || '').slice(0, 10)}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
