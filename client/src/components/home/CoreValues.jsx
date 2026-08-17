/**
 * Home 首页 - Core Values 区块（还原原网址）
 * 桌面：两列 6/6，文字在左、图片在右；移动端：图片在上、文字在下。
 * 标题等宽字体大写（45.9px），正文 25.5px，黑色胶囊按钮 Find More。
 */
import { Link } from 'react-router-dom';
import { ArrowRightIcon } from '../ui/icons.jsx';
import styles from './CoreValues.module.css';
import { asset } from '../../utils/asset.js';

export default function CoreValues() {
  return (
    <section className={styles.section}>
      <div className={styles.grid}>
        {/* 图片列：DOM 在前，桌面用 order 排到右侧 */}
        <div className={styles.imageCol}>
          <img
            src={asset('/images/itineraries/picture_wall_Sep_2025.webp')}
            alt="Skyward Journey 游客照片墙"
            loading="lazy"
          />
        </div>

        {/* 文字列 */}
        <div className={styles.textCol}>
          <h3>Why Travel with Skyward?</h3>
          <p>
            Backed by over 30 years of industry expertise from our parent company,
            our team has served 1 million global travelers, mastering the diverse
            demands and quality standards of international tourism.
          </p>
          <Link to="/pages/why-travel-with-us" className={styles.btn}>
            <span>Find More</span>
            <ArrowRightIcon size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}
