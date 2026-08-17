/**
 * 页面内容数据访问层 (Model)
 * 从 data/content/<type>/<key>.json 读取提取自站点的内容数据。
 * 数据由离线提取脚本（scripts/extract-*.mjs）生成。
 */
import fs from 'node:fs';
import path from 'node:path';
import { config } from '../config/index.js';

/** 读取一个内容 JSON 文件；不存在返回 null */
export function loadContent(type, key) {
  const safeType = String(type).replace(/[^a-z0-9_-]/gi, '');
  const safeKey = String(key).replace(/[^a-z0-9_\-一-龥]/gi, '');
  const file = path.join(config.contentDir, safeType, `${safeKey}.json`);

  if (!fs.existsSync(file)) return null;
  try {
    return JSON.parse(fs.readFileSync(file, 'utf-8'));
  } catch {
    return null;
  }
}

/** 列出某类型下所有内容条目（供搜索/索引） */
export function listContent(type) {
  const dir = path.join(config.contentDir, String(type).replace(/[^a-z0-9_-]/gi, ''));
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith('.json'))
    .map((f) => {
      const key = f.replace(/\.json$/, '');
      const data = loadContent(type, key);
      return data ? { key, ...data } : null;
    })
    .filter(Boolean);
}

/**
 * 全库搜索：遍历所有类型，匹配标题/正文/描述
 * @returns {Array<{type, key, title, excerpt, url}>}
 */
export function searchAll(query) {
  const types = ['products', 'collections', 'pages', 'blogs', 'policies'];
  const q = String(query).toLowerCase();
  const results = [];

  for (const type of types) {
    for (const item of listContent(type)) {
      const haystack = [item.title, item.description, item.bodyText, item.content]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!q || haystack.includes(q)) {
        results.push({
          type,
          key: item.key,
          title: item.title || item.name || item.handle,
          excerpt: (item.bodyText || item.description || item.content || '').slice(0, 120),
          url: item.url || `/${type === 'policies' ? 'policies' : type}/${item.key}`,
        });
      }
    }
  }
  return results.slice(0, 50);
}
