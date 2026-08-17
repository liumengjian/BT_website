/**
 * Home 首页 - Selected Itineraries 区块（还原原网址）
 * 桌面：5 列单行网格；移动端：横向滚动。
 * 每卡：图片右上红色 SALE 徽标，有评价则显示 5 星 + 评价数，
 * 主图 hover 交叉淡入次图，标题居中，Price + 价格区间。
 */
import { Link } from 'react-router-dom';
import { StarIcon } from '../ui/icons.jsx';
import styles from './ItinerariesSection.module.css';
import { asset } from '../../utils/asset.js';

/** 行程数据（真实数据，勿改动；reviews>0 才显示星级+评价数） */
const ITINERARIES = [
  {
    title: 'Freely Customized & Fun: Hidden China Journeys 【Your Rules · Authentic Encounters】',
    imgMain: asset('/images/itineraries/picture_wall_Sep_2025.webp'),
    imgSecond: asset('/images/itineraries/guest_photo_wall_1.jpg'),
    price: '$50—$9,999',
    to: '/products/customization-private-group',
    reviews: 3,
  },
  {
    title: 'Spice & Skyline: Ultimate Chongqing 【5-Day/Private Tour/2-12 pax】',
    imgMain: asset('/images/itineraries/chongqing_three_natural_bridges_1.jpg'),
    imgSecond: asset('/images/itineraries/chongqing_danzishi_old_street_1.jpg'),
    price: '$499—$799',
    to: '/products/spice-skyline-5-days-ultimate-chongqing',
    reviews: 4,
  },
  {
    title: 'Chengdu Odyssey: Photo Pilgrimage 【4-Day/Photography Private Tour/4-12 pax】',
    imgMain: asset('/images/itineraries/chengdu_jinli_latern.jpg'),
    imgSecond: asset('/images/itineraries/chengdu_IFS_2.webp'),
    price: '$549—$699',
    to: '/products/chengdu-tour-1',
    reviews: 0,
  },
  {
    title: 'Peaks & Secrets: Zhangjiajie Fairyland【4-Day/Private Tour/2-12 pax】',
    imgMain: asset('/images/itineraries/zhangjiajie_mountain_road_1.jpg'),
    imgSecond: asset('/images/itineraries/zhangjiajie_tianmen_cave_1.jpg'),
    price: '$499—$699',
    to: '/products/zhangjiajie-1',
    reviews: 0,
  },
  {
    title: 'Poetic Journey in Western Yunnan【8-Day/Shared Group Tour/2-12 pax】',
    imgMain: asset('/images/itineraries/yunnan_pudacuo_national_park_1.jpg'),
    imgSecond: asset('/images/itineraries/yunnan_dukezong_ancient_town_2.jpg'),
    price: '$50—$1,499',
    to: '/products/yunnan1',
    reviews: 0,
  },
];

export default function ItinerariesSection() {
  return (
    <section className={styles.section}>
      {/* 标题区 */}
      <div className={styles.sectionHeader}>
        <h3>Selected Itineraries</h3>
        <p>All the highlights, none of the hassle</p>
      </div>

      {/* 行程卡网格：桌面 5 列单行，移动端横向滚动 */}
      <div className={styles.grid}>
        {ITINERARIES.map((item) => (
          <Link key={item.to} to={item.to} className={styles.card}>
            {/* 图片：主图 + hover 次图交叉渐变 + 右上 SALE 徽标 */}
            <div className={styles.media}>
              <img className={styles.imgMain} src={item.imgMain} alt={item.title} loading="lazy" />
              <img className={styles.imgSecond} src={item.imgSecond} alt="" loading="lazy" />
              <span className={styles.saleBadge}>Sale</span>
            </div>

            <div className={styles.info}>
              {/* 有评价数才显示星级 + 数量 */}
              {item.reviews > 0 && (
                <div className={styles.reviewRow}>
                  <span className={styles.stars}>
                    {[1, 2, 3, 4, 5].map((i) => (
                      <StarIcon key={i} size={14} fill={1} />
                    ))}
                  </span>
                  <span className={styles.reviewCount}>{item.reviews}</span>
                </div>
              )}
              <h5 className={styles.title}>{item.title}</h5>
              <div className={styles.price}>
                <span className={styles.priceLabel}>Price</span>
                <span className={styles.priceRange}>{item.price}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* FIND MORE 按钮 */}
      <div className={styles.sectionButton}>
        <Link to="/collections/all-products" className={styles.btn}>
          Find More
        </Link>
      </div>
    </section>
  );
}
