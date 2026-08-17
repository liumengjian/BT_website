/**
 * Home 首页 - Travel By Style 分类区块（还原原网址 shopify-section-...16371564758217e773）
 * 马赛克大图卡：12 列网格，7/5 跨度交错（7+5 / 5+7 / 7+5），每卡 60vh 高，
 * 背景图 + 深色遮罩 + 居中标题/副标题 + 白色 Explore Now 胶囊按钮，整卡可点进对应集合。
 */
import { Link } from 'react-router-dom';
import { ArrowRightIcon } from '../ui/icons.jsx';
import styles from './TravelByStyle.module.css';
import { asset } from '../../utils/asset.js';

/** 分类数据：span 为 12 列中的跨度；overlay 默认 0.15（Delicacy 为 0.25） */
const STYLES = [
  {
    title: 'City Walk',
    subtitle: 'Where every corner tells a tale',
    img: asset('/images/travel-by-style/city_walk.jpg'),
    to: '/collections/city-walk',
    span: 7,
    overlay: 0.15,
  },
  {
    title: 'Natural Hiking',
    subtitle: 'Nature Calls. Will you answer?',
    img: asset('/images/itineraries/chongqing_three_natural_bridges_1.jpg'),
    to: '/collections/natural-hiking',
    span: 5,
    overlay: 0.15,
  },
  {
    title: 'Historical & Culture Exploration',
    subtitle: 'Whisper of the past- Unlock ancient secrets',
    img: asset('/images/travel-by-style/historical_culture.jpg'),
    to: '/collections/historical-cultural-exploration',
    span: 5,
    overlay: 0.15,
  },
  {
    title: 'Delicacy Adventure',
    subtitle:
      'Savor sizzling street bites, generations-old recipes, and bustling night markets—where every flavor tells a story.',
    img: asset('/images/travel-by-style/delicacy.jpg'),
    to: '/collections/delicacy-adventure',
    span: 7,
    overlay: 0.25,
  },
  {
    title: "Shopaholic's Paradise",
    subtitle:
      'Whether you hunt for designer deals or handmade treasures, this trip fuels your inner shopper.',
    img: asset('/images/travel-by-style/shopaholic.jpg'),
    to: '/collections/shopaholic-s-paradise',
    span: 7,
    overlay: 0.15,
  },
  {
    title: 'Rural Leisure Tour',
    subtitle: 'Leave the city noise, find your inner voice',
    img: asset('/images/travel-by-style/rural_leisure.jpg'),
    to: '/collections/rural-leisure-journey',
    span: 5,
    overlay: 0.15,
  },
];

export default function TravelByStyle() {
  return (
    <section className={styles.section}>
      <div className={styles.grid}>
        {STYLES.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className={`${styles.card} ${item.span === 5 ? styles.span5 : styles.span7}`}
          >
            {/* 背景图 */}
            <div className={styles.bg}>
              <img src={item.img} alt={item.title} loading="lazy" />
            </div>
            {/* 深色遮罩 */}
            <div
              className={styles.overlay}
              style={{ backgroundColor: `rgba(26, 27, 24, ${item.overlay})` }}
            />
            {/* 居中内容 */}
            <div className={styles.content}>
              <h3>{item.title}</h3>
              <p>{item.subtitle}</p>
              <span className={styles.btn}>
                Explore Now
                <ArrowRightIcon size={16} />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
