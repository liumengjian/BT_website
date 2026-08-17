/**
 * 首页 Hero 轮播（HeroSlider）
 * 时间驱动自动轮播（每 5 秒）+ 指示点点击切换。
 * 幻灯片间使用 opacity 0.6s 淡入淡出过渡。
 */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import styles from './HeroSlider.module.css';
import { asset } from '../../utils/asset.js';

/** 轮播数据：背景图、标题、副标题（可选）、链接（可选） */
const SLIDES = [
  {
    bg: asset('/images/hero/banner_visa_free.webp'),
    title: 'UNLOCK 10 DAYS VISA-FREE CHINA',
    subtitle: '',
    link: '/pages/unlock-your-10-day-visa-free-china-journey-in-2025',
  },
  {
    bg: asset('/images/hero/fish_latern.webp'),
    title: 'SEE THE BEAUTY OF FISH LANTERN',
    subtitle: "It's inheritance of ancient intangible cultural heritage craftsmanship",
    link: '',
  },
  {
    bg: asset('/images/hero/cyberpunk_skyline.webp'),
    title: 'CYBERPUNK SKYLINE',
    subtitle: 'Find magic night view in Chongqing',
    link: '/products/spice-skyline-5-days-ultimate-chongqing',
  },
];

/** 自动轮播间隔（毫秒） */
const INTERVAL = 5000;

export default function HeroSlider() {
  const [currentIndex, setCurrentIndex] = useState(0);

  // 每 5 秒自动切换，循环播放；
  // 依赖 currentIndex：点击指示点后 effect 重新执行，即"重置计时"。
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % SLIDES.length);
    }, INTERVAL);
    return () => clearInterval(timer);
  }, [currentIndex]);

  // 点击指示点：切换到对应幻灯片
  const handleDotClick = (index) => {
    setCurrentIndex(index);
  };

  return (
    <section className={styles.hero}>
      {/* 幻灯片列表：flex 横向容器，叠层淡入淡出 */}
      <div className={styles.slides}>
        {SLIDES.map((slide, index) => (
          <div
            key={slide.title}
            className={`${styles.slide} ${index === currentIndex ? styles.slideActive : ''}`}
          >
            {/* 背景图：object-fit cover */}
            <img className={styles.bg} src={slide.bg} alt={slide.title} />
            {/* 居中文本遮罩（保证白字可读） */}
            <div className={styles.overlay}>
              <h2 className={styles.title}>{slide.title}</h2>
              {slide.subtitle && <p className={styles.subtitle}>{slide.subtitle}</p>}
              {slide.link && (
                <Link to={slide.link} className={styles.ctaLink}>
                  View
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* 指示点：底部居中，点击切换 */}
      <div className={styles.dots}>
        {SLIDES.map((slide, index) => (
          <button
            key={slide.title}
            type="button"
            className={`${styles.dot} ${index === currentIndex ? styles.dotActive : ''}`}
            onClick={() => handleDotClick(index)}
            aria-label={`切换到第 ${index + 1} 张幻灯片`}
          />
        ))}
      </div>
    </section>
  );
}
