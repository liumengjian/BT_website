/**
 * 产品详情页（Dawn 主题风格）
 * 路由 /products/:handle，数据经 Vite 代理从 Koa 后端获取。
 * 左侧图片画廊 + 右侧信息购买区，桌面两列、移动端单列。
 */
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import { contentApi } from '../api/client.js';
import styles from './ProductPage.module.css';

/** 占位图：项目内无 placeholder.webp，回退到 placehold.co */
const FALLBACK_IMG = 'https://placehold.co/800x800?text=No+Image';

/** 价格格式化：499 → $499，9999 → $9,999 */
const formatPrice = (price) => `$${Number(price || 0).toLocaleString('en-US')}`;

export default function ProductPage() {
  const { handle } = useParams();
  const { addItem } = useCart();

  // 产品数据 / 加载中 / 未找到标记
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  // 交互状态：数量 / 当前主图索引 / 是否已加入购物车
  const [qty, setQty] = useState(1);
  const [active, setActive] = useState(0);
  const [added, setAdded] = useState(false);

  // 集合 handle → 标题 映射（用于面包屑显示集合名）
  const [collectionMap, setCollectionMap] = useState({});

  // 拉取产品详情；handle 变化时重置全部交互状态
  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setNotFound(false);
    setProduct(null);
    setQty(1);
    setActive(0);
    setAdded(false);

    contentApi
      .get('products', handle)
      .then((data) => {
        if (ignore) return;
        if (!data) {
          setNotFound(true); // 后端返回 null → 未找到
        } else {
          setProduct(data);
        }
      })
      .catch(() => {
        if (!ignore) setNotFound(true);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true; // 防止竞态：卸载后不再 setState
    };
  }, [handle]);

  // 拉取集合列表，建立 handle → 标题 映射
  useEffect(() => {
    contentApi
      .list('collections')
      .then((list) => {
        if (!Array.isArray(list)) return;
        const map = {};
        list.forEach((c) => {
          map[c.handle] = c.title || c.handle;
        });
        setCollectionMap(map);
      })
      .catch(() => {
        /* 集合名加载失败时静默降级为 handle 原文 */
      });
  }, []);

  // 图片列表：为空时使用占位图
  const images = product?.images?.length ? product.images : [FALLBACK_IMG];
  const mainImage = images[active] || FALLBACK_IMG;

  // 当前集合名（取第一个集合，未查到映射则用 handle 原文）
  const currentCollection = product?.collections?.[0];
  const collectionTitle = currentCollection ? collectionMap[currentCollection] || currentCollection : '';

  // 加入购物车：校验产品存在后调用 useCart 的 addItem，并短暂提示
  function handleAdd() {
    if (!product) return;
    addItem(
      {
        id: product.handle,
        title: product.title,
        price: product.price,
        image: product.images?.[0],
      },
      qty
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  }

  // 加载中
  if (loading) {
    return (
      <div className="container">
        <p className={styles.status}>加载中…</p>
      </div>
    );
  }

  // 未找到产品
  if (notFound || !product) {
    return (
      <div className={`container ${styles.statusBlock}`}>
        <p className={styles.status}>产品不存在</p>
        <Link to="/" className="btn btn--outline">
          返回首页
        </Link>
      </div>
    );
  }

  return (
    <div className={`container ${styles.page}`}>
      {/* 面包屑：首页 / 集合名 / 标题 */}
      <nav className={styles.breadcrumb}>
        <Link to="/">首页</Link>
        {currentCollection && (
          <>
            <span className={styles.sep}>/</span>
            <Link to={`/collections/${currentCollection}`}>{collectionTitle}</Link>
          </>
        )}
        <span className={styles.sep}>/</span>
        <span className={styles.crumb}>{product.title}</span>
      </nav>

      <div className={styles.layout}>
        {/* 左：图片画廊 */}
        <div className={styles.gallery}>
          <div className={styles.mainImageWrap}>
            <img className={styles.mainImage} src={mainImage} alt={product.title} />
          </div>
          {images.length > 1 && (
            <div className={styles.thumbs}>
              {images.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  className={`${styles.thumb} ${i === active ? styles.thumbActive : ''}`}
                  onClick={() => setActive(i)}
                  aria-label={`查看第 ${i + 1} 张图片`}
                >
                  <img src={img} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 右：信息与购买 */}
        <div className={styles.info}>
          <p className={styles.vendor}>Skyward Journey</p>
          <h1 className={styles.title}>{product.title}</h1>
          <div className={styles.priceRow}>
            <span className={styles.price}>{formatPrice(product.price)}</span>
            {product.compareAtPrice > product.price && (
              <s className={styles.compare}>{formatPrice(product.compareAtPrice)}</s>
            )}
          </div>
          {product.productType && <span className={styles.tag}>{product.productType}</span>}
          <p className={styles.description}>{product.description}</p>

          {/* 数量 + 加购 */}
          <div className={styles.buyRow}>
            <div className={styles.qty}>
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="减少数量"
              >
                −
              </button>
              <input readOnly value={qty} />
              <button type="button" onClick={() => setQty((q) => q + 1)} aria-label="增加数量">
                +
              </button>
            </div>
            <button type="button" className={`btn btn--accent ${styles.addBtn}`} onClick={handleAdd}>
              ADD TO CART
            </button>
          </div>
          <p className={styles.addedMsg}>{added ? '已加入购物车 ✓' : ''}</p>

          {/* 详情正文：按空行分段 */}
          {product.bodyText && (
            <div className={styles.bodyText}>
              {product.bodyText
                .split('\n')
                .map((p) => p.trim())
                .filter(Boolean)
                .map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
            </div>
          )}

          {/* 所属集合 */}
          {product.collections?.length > 0 && (
            <div className={styles.collections}>
              <span>Collections:</span>
              {product.collections.map((c) => (
                <Link key={c} to={`/collections/${c}`}>
                  {collectionMap[c] || c}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
