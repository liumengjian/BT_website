/**
 * 全站搜索页 SearchPage
 * 路由 /search，数据经 contentApi.search(q) 从后端 Koa 获取。
 * q 初始化自 URL query，提交时写入 URL；输入变化即触发搜索（搜索即打字即出结果）。
 */
import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { contentApi } from '../api/client.js';
import styles from './SearchPage.module.css';

// 类型标签映射（大写展示）
const TYPE_LABELS = {
  products: 'PRODUCT',
  collections: 'COLLECTION',
  pages: 'PAGE',
  blogs: 'BLOG',
  policies: 'POLICY',
};

// 取类型标签，未知类型回退为大写原文
const typeLabel = (type) => TYPE_LABELS[type] || String(type || '').toUpperCase();

export default function SearchPage() {
  // 搜索关键词初始化自 URL query
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [q, setQ] = useState(searchParams.get('q') || '');
  // 搜索结果与加载状态；submitted 表示已提交过搜索（q 非空）
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const submitted = q.trim() !== '';

  // 提交表单：将关键词写入 URL，便于分享/收藏
  const handleSubmit = (e) => {
    e.preventDefault();
    navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  // 从 URL 读到的关键词（字符串，作为同步依据）
  const qFromUrl = searchParams.get('q') || '';

  // 保持输入框与 URL query 同步（浏览器前进/后退或站内跳转到新搜索词时更新）
  useEffect(() => {
    if (qFromUrl !== q) setQ(qFromUrl);
    // 仅依赖 URL 关键词；q 由用户输入驱动，不在依赖里避免覆盖正在输入的内容
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qFromUrl]);

  // q 变化时触发搜索；空字符串清空结果
  useEffect(() => {
    let cancelled = false; // 防止组件卸载后更新状态
    const query = q.trim();

    // 搜索为空：清空结果并结束加载
    if (!query) {
      setResults([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    contentApi
      .search(query)
      .then((data) => {
        if (!cancelled) setResults(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        if (!cancelled) console.error('搜索失败:', err);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [q]);

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <h1 className={styles.heading}>SEARCH</h1>
        <form className={styles.form} onSubmit={handleSubmit}>
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search products, tours, articles..."
            className={styles.input}
          />
          <button className="btn btn--accent" type="submit">
            Search
          </button>
        </form>
      </header>

      <div className={styles.container}>
        {/* 加载中 */}
        {loading && <p className={styles.state}>搜索中...</p>}

        {/* 无结果 */}
        {!loading && submitted && results.length === 0 && (
          <p className={styles.state}>未找到与「{q}」匹配的结果</p>
        )}

        {/* 结果列表 */}
        {!loading && results.length > 0 && (
          <ul className={styles.list}>
            {results.map((r) => (
              <li key={r.type + r.key}>
                <Link to={r.url} className={styles.item}>
                  <span className={styles.type}>{typeLabel(r.type)}</span>
                  <h3 className={styles.title}>{r.title}</h3>
                  {r.excerpt && <p className={styles.excerpt}>{r.excerpt}</p>}
                </Link>
              </li>
            ))}
          </ul>
        )}

        {/* 初始引导 */}
        {!loading && !submitted && <p className={styles.state}>输入关键词开始搜索</p>}
      </div>
    </div>
  );
}
