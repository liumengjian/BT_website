/**
 * 站点 Footer（深色，多列）
 * 品牌介绍 + 关于/帮助/合作 + 社交 + 版权。
 */
import { Link } from 'react-router-dom';
import styles from './Footer.module.css';

const COLUMNS = [
  {
    title: 'About Skyward',
    links: [
      { label: 'About Skyward Journey', to: '/pages/about-skyward-journey' },
      { label: 'Why Travel with us', to: '/pages/why-travel-with-us' },
      { label: 'Privacy Policy', to: '/policies/privacy-policy' },
      { label: 'Shipping Policy', to: '/policies/shipping-policy' },
      { label: 'Terms & Conditions', to: '/policies/terms-of-service' },
      { label: 'Blog', to: '/blogs/travel-tips' },
    ],
  },
  {
    title: 'Help Center',
    links: [
      { label: 'Cancellation & Refund', to: '/policies/refund-policy' },
      { label: 'Preparation Before Journey', to: '/blogs/travel-tips/10-must-to-do-things-before-go-to-china' },
      { label: 'Payment Method', to: '/pages/payment-method' },
      { label: 'FAQ', to: '/pages/faq' },
    ],
  },
  {
    title: 'Partner & Program',
    links: [
      { label: 'Business Cooperation', to: '/pages/business-cooperation' },
    ],
  },
];

const SOCIALS = ['Facebook', 'X', 'Instagram', 'TikTok', 'YouTube'];

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        {/* 品牌介绍 */}
        <div className={styles.brand}>
          <h3 style={{ fontSize: 20, fontWeight: 700 }}>Skyward Journey</h3>
          <p>
            We have always believed that every traveler should feel as unbound as
            the clouds on their journey, embracing the rhythm of life with
            effortless serenity.
          </p>
          <div className={styles.social}>
            {SOCIALS.map((s) => (
              <a key={s} href="#" className={styles.socialLink} onClick={(e) => e.preventDefault()}>
                {s}
              </a>
            ))}
          </div>
        </div>

        {/* 链接列 */}
        {COLUMNS.map((col) => (
          <div key={col.title} className={styles.col}>
            <h4>{col.title}</h4>
            <ul>
              {col.links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* 底部 */}
      <div className={styles.bottom}>
        <span>© 2026, Skyward Journey</span>
        <span>
          Powered by <a href="#" onClick={(e) => e.preventDefault()}>Shopify</a>
        </span>
        <div className={styles.payments}>
          <span>Payment methods: </span>
          <span>PayPal</span>
        </div>
      </div>
    </footer>
  );
}
