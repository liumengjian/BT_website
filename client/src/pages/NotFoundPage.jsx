/**
 * 404 页面
 * 显示"页面未找到"提示与两个操作按钮（返回首页 / 浏览全部产品）。
 * 按钮复用全局 global.css 中的 btn / btn--solid / btn--outline 类，
 * 其余布局样式来自 NotFoundPage.module.css。
 */
import { Link } from 'react-router-dom';
import styles from './NotFoundPage.module.css';

export default function NotFoundPage() {
  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <p className={styles.code}>404</p>
        <h1 className={styles.heading}>Page not found</h1>
        <p className={styles.text}>
          Sorry, the page you visited does not exist. It may have been moved or deleted.
        </p>
        <div className={styles.actions}>
          <Link to="/" className="btn btn--solid">
            GO HOME
          </Link>
          <Link to="/collections/all-products" className="btn btn--outline">
            BROWSE TOURS
          </Link>
        </div>
      </div>
    </div>
  );
}
