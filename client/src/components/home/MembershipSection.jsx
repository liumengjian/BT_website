/**
 * Home 首页 - Membership 会员订阅区块
 * 背景图 + 深色遮罩 + 居中内容；邮箱订阅表单做前端校验。
 */
import { useState, useEffect, useRef } from 'react';
import styles from './MembershipSection.module.css';

/** 邮箱格式校验正则 */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function MembershipSection() {
  // 输入框内容与提示消息
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  // 成功提示的定时器句柄，用于卸载时清理
  const timerRef = useRef(null);

  // 组件卸载时清除定时器，避免内存泄漏
  useEffect(() => {
    return () => clearTimeout(timerRef.current);
  }, []);

  /** 提交订阅：校验邮箱格式并给出对应提示 */
  const handleSubmit = (e) => {
    e.preventDefault();
    clearTimeout(timerRef.current);

    if (!EMAIL_REGEX.test(email)) {
      // 非法邮箱：提示错误
      setMsg('Please enter a valid email address.');
      return;
    }

    // 合法邮箱：提示成功并清空输入，2.5 秒后清空提示
    setMsg('Thanks for subscribing!');
    setEmail('');
    timerRef.current = setTimeout(() => {
      setMsg('');
    }, 2500);
  };

  return (
    <section className={styles.membership}>
      {/* 全铺深色遮罩 */}
      <div className={styles.overlay} />
      <div className={styles.content}>
        <h3>ENJOY CLOUDS* MEMBERSHIP</h3>
        <p>Subscribe and be a part of Clouds*! Exclusive experience and fun with local friends!</p>
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button type="submit">Subscribe</button>
        </form>
        {msg && <p className={styles.msg}>{msg}</p>}
      </div>
    </section>
  );
}
