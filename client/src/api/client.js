/**
 * Axios 封装
 * 统一 API 请求入口。开发环境经 Vite 代理 /bt → Koa(3101)。
 * 部署后走 www.prina.site/bt/api/...（nginx 反代到 Koa /api）。
 */
import axios from 'axios';
import { asset } from '../utils/asset.js';

const http = axios.create({
  baseURL: '/bt/api',
  timeout: 10000,
});

/**
 * 递归重写响应数据：内容 JSON 里以 /images/ 开头的本地图片路径
 * 需要带上 base 前缀（/BT），否则子路径部署下图片 404。
 * 仅处理 /images/ 开头的字符串，CDN 直链 / 其他字段不受影响。
 */
function rewriteImages(node) {
  if (typeof node === 'string') return node.startsWith('/images/') ? asset(node) : node;
  if (Array.isArray(node)) return node.map(rewriteImages);
  if (node && typeof node === 'object') {
    const out = {};
    for (const k of Object.keys(node)) out[k] = rewriteImages(node[k]);
    return out;
  }
  return node;
}

// 响应拦截：解包统一结构 { code, message, data }，并重写图片路径
http.interceptors.response.use(
  (res) => {
    const body = res.data;
    // 后端统一返回 { code: 0, message, data }
    if (body && typeof body === 'object' && 'code' in body) {
      if (body.code === 0) return rewriteImages(body.data);
      return Promise.reject(new Error(body.message || '请求失败'));
    }
    return rewriteImages(body);
  },
  (err) => {
    console.error('[api] 请求异常:', err.message);
    return Promise.reject(err);
  }
);

/** 评价 API */
export const reviewApi = {
  /**
   * 获取评价列表
   * @param {object} params - { language?, minRating?, sort?, page?, limit? }
   */
  list(params = {}) {
    return http.get('/reviews', { params });
  },
  /** 评价统计（平均分/总数/评分分布） */
  summary() {
    return http.get('/reviews/summary');
  },
};

/** 内容 API（产品/集合/页面/博客/政策） */
export const contentApi = {
  /** 单条内容：/content/:type/:key */
  get(type, key) {
    return http.get(`/content/${type}/${key}`);
  },
  /** 某类型全部：/content/:type */
  list(type) {
    return http.get(`/content/${type}`);
  },
  /** 全站搜索：/search?q= */
  search(q) {
    return http.get('/search', { params: { q } });
  },
};

export default http;
