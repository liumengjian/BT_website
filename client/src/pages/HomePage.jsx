/**
 * 首页
 * 按原站 skywardjourney.com 的区块顺序组装：
 * Hero 轮播 → 热门城市 → 核心价值 → 客户评价(轮播) → 精选行程 → Travel By Style 分类 → 博客 → 会员订阅
 */
import HeroSlider from '../components/home/HeroSlider.jsx';
import PopularCities from '../components/home/PopularCities.jsx';
import CoreValues from '../components/home/CoreValues.jsx';
import ReviewsSection from '../components/home/ReviewsSection.jsx';
import ItinerariesSection from '../components/home/ItinerariesSection.jsx';
import TravelByStyle from '../components/home/TravelByStyle.jsx';
import BlogSection from '../components/home/BlogSection.jsx';
import MembershipSection from '../components/home/MembershipSection.jsx';

export default function HomePage() {
  return (
    <main>
      <HeroSlider />
      <PopularCities />
      <CoreValues />
      <ReviewsSection />
      <ItinerariesSection />
      <TravelByStyle />
      <BlogSection />
      <MembershipSection />
    </main>
  );
}
