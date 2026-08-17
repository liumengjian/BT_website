/**
 * PopularCities — 首页「热门城市」区块
 * 标题区 + 城市卡片网格（图片 + 城市名）+ ALL CITIES 按钮。
 */
import { Link } from 'react-router-dom';
import styles from './PopularCities.module.css';
import { asset } from '../../utils/asset.js';

/** 城市数据：城市名、图片路径、集合页链接 */
const CITIES = [
  { name: 'Chongqing', image: asset('/images/cities/chongqing_raffles_1.webp'), to: '/collections/chongqing' },
  { name: 'Chengdu', image: asset('/images/cities/chengdu_panda_1.webp'), to: '/collections/chengdu' },
  { name: 'Xizang', image: asset('/images/cities/xizang_potala_2.jpg'), to: '/collections/tibet-city-of-faith-and-sunshine' },
  { name: 'Zhangjiajie', image: asset('/images/cities/zhangjiajie_monkey_1.webp'), to: '/collections/zhangjiajie' },
  { name: 'Yunnan', image: asset('/images/cities/yunnan_lijiang_ancient_town_1.jpg'), to: '/collections/yunnan-chinas-tropical-whisperer' },
];

export default function PopularCities() {
  return (
    <section className={styles.section}>
      {/* 标题区 */}
      <div className={styles.sectionHeader}>
        <h3>POPULAR CITIES</h3>
        <p>To feel the breath of a city</p>
      </div>

      {/* 城市卡片网格 */}
      <div className={styles.grid}>
        {CITIES.map((city) => (
          <Link key={city.name} to={city.to} className={styles.card}>
            <img src={city.image} alt={city.name} />
            <span className={styles.label}>{city.name}</span>
          </Link>
        ))}
      </div>

      {/* 全部城市按钮 */}
      <div className={styles.sectionButton}>
        <Link to="/collections" className={styles.btn}>
          ALL CITIES
        </Link>
      </div>
    </section>
  );
}
