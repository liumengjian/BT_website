/**
 * 内容控制器 (Controller)
 */
import { getContent, getContentList, searchContent } from '../service/content.service.js';

/** GET /api/content/:type/:key — 单页内容 */
export async function getContentByKey(ctx) {
  const { type, key } = ctx.params;
  ctx.body = await getContent(type, key);
}

/** GET /api/content/:type — 类型列表 */
export async function getContentListByType(ctx) {
  const { type } = ctx.params;
  ctx.body = await getContentList(type);
}

/** GET /api/search?q= — 全库搜索 */
export async function searchContentController(ctx) {
  const { q } = ctx.query;
  ctx.body = await searchContent(q);
}
