/**
 * 全局配置模块
 * 从环境变量读取，带默认值兜底（默认即用户提供的远程数据库）。
 */
import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const config = {
  /** Koa 服务监听端口 */
  port: Number(process.env.PORT || 3101),

  /** MySQL 连接池配置 */
  db: {
    host: process.env.DB_HOST || '111.229.133.119',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'BT_website',
    password: process.env.DB_PASSWORD || 'BT_website',
    database: process.env.DB_DATABASE || 'bt_website',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    connectTimeout: 10000, // 10s 连接超时，超时则降级到本地 JSON
  },

  /** 内容数据目录（从站点提取的各页面 JSON） */
  contentDir: process.env.CONTENT_DIR || path.resolve(__dirname, '../../data/content'),

  /** 种子数据文件（评价，回退数据源） */
  seedReviewsFile: path.resolve(__dirname, '../../data/reviews.seed.json'),
};
