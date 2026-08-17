/**
 * Home 首页 - Blog 区块
 * 标题区 + 3 篇真实博文卡片 + READ MORE 按钮。
 * 交互：hover 时图片缩放 + 标题/READ MORE 变橙色。
 */
import { Link } from 'react-router-dom';
import styles from './BlogSection.module.css';
import { asset } from '../../utils/asset.js';

/** 博客文章数据（真实，来自原站） */
const posts = [
  {
    date: 'Aug 2026',
    title:
      "Dancing in the Sunset: The Origins & Present of China's Square Dance Culture",
    image: asset('/images/blog/blog_square_dance.webp'),
    href: '/blogs/travel-tips/dancing-in-the-sunset-the-origins-present-of-chinas-square-dance-culture',
    excerpt:
      'Where does China’s beloved evening ritual come from? Take a closer look at the park gatherings that light up city nights.',
  },
  {
    date: 'Jun 2026',
    title: "What's the most important thing when traveling in China? eSIM",
    image: asset('/images/blog/blog_esim.webp'),
    href: '/blogs/travel-tips/whats-the-most-important-thing-when-traveling-in-china-esim',
    excerpt:
      'Staying connected is easier than you think — here’s why an eSIM is your best travel companion in China.',
  },
  {
    date: 'May 2026',
    title: "Step-by-step guidance! Let's use WeChat like a local (Ep.01)",
    image: asset('/images/blog/blog_wechat_ep01.webp'),
    href: '/blogs/travel-tips/step-by-step-guidance-lets-use-wechat-like-a-local-ep-01',
    excerpt:
      'Scan, pay, chat, and book — learn the essential first steps to use WeChat like a local.',
  },
];

export default function BlogSection() {
  return (
    <section className={styles.section}>
      {/* 标题区 */}
      <div className={styles.sectionHeader}>
        <h3>BLOG</h3>
        <p>Your Next Trip Starts with a Scroll</p>
      </div>

      {/* 3 篇博文卡片 */}
      <div className={styles.grid}>
        {posts.map((post) => (
          <Link key={post.href} to={post.href} className={styles.card}>
            <img
              src={post.image}
              alt={post.title}
              className={styles.image}
              loading="lazy"
            />
            <div className={styles.info}>
              <span className={styles.date}>{post.date}</span>
              <h4 className={styles.title}>{post.title}</h4>
              <p className={styles.excerpt}>{post.excerpt}</p>
              <span className={styles.readMore}>READ MORE</span>
            </div>
          </Link>
        ))}
      </div>

      {/* 底部按钮 */}
      <div className={styles.sectionButton}>
        <Link to="/blogs/travel-tips" className={styles.btn}>
          READ MORE
        </Link>
      </div>
    </section>
  );
}
