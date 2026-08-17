/**
 * 静态资源路径助手
 * 站点部署在子路径下（如 www.prina.site/BT），所有以 `/` 开头的本地资源
 * 必须带上 Vite base 前缀（import.meta.env.BASE_URL），否则浏览器会从域名根
 * 路径请求资源导致 404。
 *
 * 幂等：已带前缀的路径直接返回，可安全重复调用（拦截器与页面 asset() 会
 * 对同一值先后处理，防止出现 `/BT/BT/...` 双前缀）。
 */
export const BASE = import.meta.env.BASE_URL.replace(/\/+$/, ''); // '/BT'

export function asset(p) {
  if (typeof p !== 'string') return p;        // undefined / 数字等原样返回
  if (!p.startsWith('/')) return p;           // https:// 等绝对 URL 不动
  if (BASE && p.startsWith(BASE)) return p;   // 已带前缀 → 幂等
  return `${BASE}${p}`;
}

export default asset;
