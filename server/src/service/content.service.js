/**
 * 内容业务逻辑层 (Service)
 */
import { loadContent, listContent, searchAll } from '../model/content.model.js';

/** 按类型+key 读取单页内容 */
export async function getContent(type, key) {
  const data = loadContent(type, key);
  if (!data) return { code: 404, message: 'content not found', data: null };
  return { code: 0, message: 'ok', data };
}

/** 列出某类型全部内容 */
export async function getContentList(type) {
  const items = listContent(type);
  return { code: 0, message: 'ok', data: items };
}

/** 搜索 */
export async function searchContent(q) {
  const results = searchAll(q);
  return { code: 0, message: 'ok', data: results };
}
