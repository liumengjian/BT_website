/**
 * 数据库初始化脚本
 * 1) 幂等创建 `reviews` 表（已存在则跳过）
 * 2) 表为空时，从 data/reviews.seed.json 植入种子评价数据
 *
 * 用法：node scripts/init-db.js
 */
import mysql from 'mysql2/promise';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config } from '../src/config/index.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function main() {
  console.log('🔌 连接远程 MySQL:', `${config.db.host}:${config.db.port}/${config.db.database}`);

  let conn;
  try {
    conn = await mysql.createConnection(config.db);

    // 1) 幂等建表
    const createSql = `
      CREATE TABLE IF NOT EXISTS reviews (
        id INT AUTO_INCREMENT PRIMARY KEY,
        author VARCHAR(100) NOT NULL COMMENT '评价人姓名',
        content TEXT NOT NULL COMMENT '评价内容',
        rating TINYINT NOT NULL DEFAULT 5 COMMENT '评分 1-5',
        language CHAR(5) NOT NULL DEFAULT 'en' COMMENT '语言代码 (en/it/de/zh/ms...)',
        date DATE NOT NULL COMMENT '评价日期',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_language (language),
        INDEX idx_rating (rating)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='客户评价表'
    `;
    await conn.query(createSql);
    console.log('✅ reviews 表已就绪');

    // 2) 检查是否已有数据
    const [[{ cnt }]] = await conn.query('SELECT COUNT(*) AS cnt FROM reviews');

    if (Number(cnt) > 0) {
      console.log(`ℹ️  表中已有 ${cnt} 条评价，跳过播种（如需重置请先 TRUNCATE）`);
    } else {
      // 3) 读取种子数据并批量插入
      const seedFile = path.resolve(__dirname, '../data/reviews.seed.json');
      const seeds = JSON.parse(fs.readFileSync(seedFile, 'utf-8'));

      for (const r of seeds) {
        await conn.query(
          'INSERT INTO reviews (author, content, rating, language, date) VALUES (?, ?, ?, ?, ?)',
          [r.author, r.content, r.rating, r.language, r.date]
        );
      }
      console.log(`✅ 已播种 ${seeds.length} 条评价（含中/英/意/德/马来文）`);
    }

    // 4) 校验
    const [rows] = await conn.query(
      'SELECT COUNT(*) AS total, ROUND(AVG(rating), 2) AS avg FROM reviews'
    );
    console.log(`📊 当前统计: ${rows[0].total} 条评价, 平均分 ${rows[0].avg}`);
  } catch (err) {
    console.error('❌ 数据库初始化失败:', err.message);
    console.error('   请检查 server/.env 配置与网络连通性。');
    process.exitCode = 1;
  } finally {
    if (conn) await conn.end();
  }
}

main();
