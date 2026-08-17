/**
 * 应用路由
 * 保留原站路径结构作为路由：/products/:handle、/collections/:handle、
 * /pages/:handle、/blogs/:blog/:handle、/policies/:name 等。
 */
import { Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Layout from './components/layout/Layout.jsx';
import HomePage from './pages/HomePage.jsx';
import ProductPage from './pages/ProductPage.jsx';
import CollectionPage from './pages/CollectionPage.jsx';
import CollectionsIndexPage from './pages/CollectionsIndexPage.jsx';
import PageDetail from './pages/PageDetail.jsx';
import BlogIndexPage from './pages/BlogIndexPage.jsx';
import ArticlePage from './pages/ArticlePage.jsx';
import PolicyPage from './pages/PolicyPage.jsx';
import SearchPage from './pages/SearchPage.jsx';
import CartPage from './pages/CartPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

/** 路由切换时回到顶部 */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/cart" element={<CartPage />} />

          {/* 集合 */}
          <Route path="/collections" element={<CollectionsIndexPage />} />
          <Route path="/collections/:handle" element={<CollectionPage />} />

          {/* 产品 */}
          <Route path="/products/:handle" element={<ProductPage />} />

          {/* 静态页面 */}
          <Route path="/pages/:handle" element={<PageDetail />} />

          {/* 博客 */}
          <Route path="/blogs/:blog" element={<BlogIndexPage />} />
          <Route path="/blogs/:blog/:handle" element={<ArticlePage />} />

          {/* 政策 */}
          <Route path="/policies/:name" element={<PolicyPage />} />

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </>
  );
}
