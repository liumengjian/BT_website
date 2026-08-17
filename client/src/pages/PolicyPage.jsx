/**
 * 政策页（Policies）
 * 路由 /policies/:name，如 privacy-policy / terms-of-service。
 * 数据经 contentApi 从后端 Koa 获取；未找到时提示"该页面不存在"。
 */
import { Link, useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { contentApi } from '../api/client.js';
import styles from './PolicyPage.module.css';

export default function PolicyPage() {
  const { name } = useParams();

  // 政策内容状态：{ name, title, bodyText } 或 null
  const [policy, setPolicy] = useState(null);
  // 加载状态
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false; // 防止组件卸载后更新状态
    setLoading(true);

    contentApi
      .get('policies', name)
      .then((data) => {
        // data 可能为 { name, title, bodyText } 或 null
        if (!cancelled) setPolicy(data);
      })
      .catch(() => {
        // 未找到或请求出错：置空交由 UI 提示
        if (!cancelled) setPolicy(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [name]);

  // 未找到：显示"该页面不存在"
  if (!loading && !policy) {
    return (
      <div className={styles.page}>
        <header className={styles.pageHeader}>
          <h1 className={styles.heading}>该页面不存在</h1>
        </header>
        <div className={styles.container}>
          <div className={styles.content}>
            <p>未找到该政策页面，请检查链接是否正确。</p>
            <Link to="/" className={styles.backLink}>
              返回首页
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 加载中：暂不渲染正文，避免空内容闪烁
  if (loading || !policy) {
    return <div className={styles.page} />;
  }

  const { title, bodyText = '' } = policy;

  return (
    <div className={styles.page}>
      <header className={styles.pageHeader}>
        <h1 className={styles.heading}>{title}</h1>
      </header>
      <div className={styles.container}>
        <div className={styles.content}>
          {/* 按空行拆分正文，逐段渲染为 <p> */}
          {bodyText
            .split('\n')
            .filter(Boolean)
            .map((p, i) => (
              <p key={i}>{p}</p>
            ))}
        </div>
      </div>
    </div>
  );
}
