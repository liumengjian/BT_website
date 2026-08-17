/**
 * 站点 Header
 * 公告栏（橙色标语）+ 主 Header（Logo、主导航、搜索/账户/购物车图标、移动端抽屉）。
 * 购物车数量从 CartContext 读取。
 */
import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../../context/CartContext.jsx';
import { SearchIcon, CartIcon, MenuIcon, ChevronDownIcon } from '../ui/icons.jsx';
import styles from './Header.module.css';
import { asset } from '../../utils/asset.js';

/** 主导航（含下拉） */
const NAV_LINKS = [
  { label: 'Home', to: '/' },
  {
    label: 'Popular Cities',
    to: '/collections',
    children: [
      { label: 'Chongqing', to: '/collections/chongqing' },
      { label: 'Chengdu', to: '/collections/chengdu' },
      { label: 'Zhangjiajie', to: '/collections/zhangjiajie' },
      { label: 'Yunnan', to: '/collections/yunnan-chinas-tropical-whisperer' },
      { label: 'Xizang', to: '/collections/tibet-city-of-faith-and-sunshine' },
      { label: 'Xinjiang', to: '/collections/xinjiang-eurasias-kaleidoscope' },
    ],
  },
  { label: 'Blog', to: '/blogs/travel-tips' },
  { label: 'About', to: '/pages/about-skyward-journey' },
  { label: 'Why Travel With Us', to: '/pages/why-travel-with-us' },
];

export default function Header() {
  const [openDropdown, setOpenDropdown] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { count } = useCart();
  // 首页：Header 悬浮在 Hero banner 上（透明背景 + 白字）；
  // 滚动超过 banner 后恢复白底深字，避免白字叠在白底上不可读。
  const { pathname } = useLocation();
  const isHome = pathname === '/';
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const headerClass = [
    styles.header,
    isHome ? styles.overBanner : '',
    isHome && scrolled ? styles.scrolled : '',
  ].filter(Boolean).join(' ');

  return (
    <>
      {/* 公告栏：品牌标语 */}
      <div className={styles.announcementBar}>
        Skyward Journey, Soulward Harmony, Justified Serenity
      </div>

      <header className={headerClass}>
        <div className={styles.headerInner}>
          <div className={styles.left}>
            <button
              className={styles.menuBtn}
              onClick={() => setDrawerOpen(true)}
              aria-label="打开菜单"
            >
              <MenuIcon size={24} />
            </button>

            <nav className={styles.navList}>
              {NAV_LINKS.map((link) => (
                <div
                  key={link.label}
                  className={styles.dropdownTrigger}
                  onMouseEnter={() => link.children && setOpenDropdown(link.label)}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <Link to={link.to} className={styles.navLink}>
                    {link.children && (
                      <span className={styles.navLinkDropdown}>
                        {link.label} <ChevronDownIcon size={12} />
                      </span>
                    )}
                    {!link.children && link.label}
                  </Link>
                  {link.children && (
                    <div className={`${styles.dropdown} ${openDropdown === link.label ? styles.open : ''}`}>
                      {link.children.map((child) => (
                        <Link key={child.to} to={child.to} className={styles.dropdownItem}>
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </nav>
          </div>

          {/* Logo */}
          <div className={styles.logoWrap}>
            <Link to="/">
              <img
                className={styles.logo}
                src={asset('/images/logo/Skyward_Logo.png')}
                alt="Skyward Journey"
              />
            </Link>
          </div>

          {/* 右侧图标 */}
          <div className={styles.right}>
            <Link to="/search" className={styles.iconLink} aria-label="搜索">
              <SearchIcon />
            </Link>
            <Link to="/cart" className={styles.iconLink} aria-label="购物车">
              <CartIcon />
              {count > 0 && <span className={styles.cartCount}>{count}</span>}
            </Link>
          </div>
        </div>
      </header>

      {/* 移动端抽屉 */}
      <div
        className={`${styles.drawerOverlay} ${drawerOpen ? styles.open : ''}`}
        onClick={() => setDrawerOpen(false)}
      />
      <div className={`${styles.drawer} ${drawerOpen ? styles.open : ''}`}>
        <button className={styles.drawerClose} onClick={() => setDrawerOpen(false)} aria-label="关闭菜单">
          ✕
        </button>
        {NAV_LINKS.map((link) => (
          <Link
            key={link.label}
            to={link.to}
            className={styles.drawerLink}
            onClick={() => setDrawerOpen(false)}
          >
            {link.label}
          </Link>
        ))}
      </div>
    </>
  );
}
