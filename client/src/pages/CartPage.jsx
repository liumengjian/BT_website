/**
 * 购物车页（Cart）
 * 展示购物车商品列表、数量增减、行小计与订单摘要。
 * 数据与操作来自 CartContext（已内置 localStorage 持久化），
 * 结账为演示用途，无真实支付后端。
 */
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext.jsx';
import styles from './CartPage.module.css';
import { asset } from '../utils/asset.js';

/** 价格格式化：499 → $499，1500 → $1,500 */
function format(value) {
  return `$${Number(value).toLocaleString('en-US')}`;
}

export default function CartPage() {
  const { items, count, total, removeItem, updateQty, clear } = useCart();

  return (
    <div className={styles.page}>
      <h1 className={styles.heading}>YOUR CART</h1>

      {items.length === 0 ? (
        // 空购物车：提示 + 继续购物入口
        <div className={styles.empty}>
          <p>Your cart is currently empty.</p>
          <Link to="/collections/all-products" className="btn btn--solid">
            CONTINUE SHOPPING
          </Link>
        </div>
      ) : (
        // 两列布局：左侧商品列表 + 右侧订单摘要（container 为全局布局类）
        <div className={`container ${styles.layout}`}>
          <div className={styles.list}>
            {items.map((item) => (
              <div className={styles.item} key={item.id}>
                {/* 商品图 */}
                <Link to={`/products/${item.id}`} className={styles.media}>
                  <img src={asset(item.image || '/images/itineraries/placeholder.webp')} alt={item.title} />
                </Link>

                {/* 商品信息 */}
                <div className={styles.info}>
                  <Link to={`/products/${item.id}`} className={styles.title}>
                    {item.title}
                  </Link>
                  <span className={styles.price}>{format(item.price)}</span>
                  <div className={styles.qtyRow}>
                    {/* 数量减：减到 0 时 CartContext 自动移除该项 */}
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => updateQty(item.id, item.qty - 1)}
                    >
                      −
                    </button>
                    <span>{item.qty}</span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => updateQty(item.id, item.qty + 1)}
                    >
                      +
                    </button>
                    <button type="button" className={styles.remove} onClick={() => removeItem(item.id)}>
                      Remove
                    </button>
                  </div>
                </div>

                {/* 行小计 */}
                <div className={styles.lineTotal}>{format(item.price * item.qty)}</div>
              </div>
            ))}
          </div>

          {/* 订单摘要 */}
          <aside className={styles.summary}>
            <h2>Order Summary</h2>
            <div className={styles.row}>
              <span>Subtotal ({count} items)</span>
              <span>{format(total)}</span>
            </div>
            <div className={styles.row}>
              <span>Shipping</span>
              <span>Calculated at checkout</span>
            </div>
            <div className={`${styles.row} ${styles.total}`}>
              <span>Total</span>
              <span>{format(total)}</span>
            </div>
            <button
              type="button"
              className={`btn btn--accent ${styles.checkout}`}
              onClick={() => alert('Checkout is a demo — this clone has no payment backend.')}
            >
              CHECKOUT
            </button>
            <button type="button" className={styles.clearBtn} onClick={clear}>
              Clear cart
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
