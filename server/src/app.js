/**
 * Koa 应用入口
 * 组装中间件与路由，启动 HTTP 服务。
 *
 * 启动：npm run dev   （开发，node --watch）
 *        npm start     （生产）
 */
import Koa from 'koa';
import cors from '@koa/cors';
import apiRouter from './route/index.js';
import { errorHandler, notFoundHandler } from './middleware/error.js';
import { config } from './config/index.js';

const app = new Koa();

// 日志中间件（极简）
app.use(async (ctx, next) => {
  const start = Date.now();
  await next();
  const ms = Date.now() - start;
  console.log(`${ctx.method} ${ctx.originalUrl} - ${ctx.status} ${ms}ms`);
});

// 全局错误处理（放在最前，包裹后续中间件）
app.use(errorHandler);

// CORS：允许前端开发服务器跨域访问
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || '*',
    allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
  })
);

// 注册 API 路由
app.use(apiRouter.routes());
app.use(apiRouter.allowedMethods());

// 404 兜底
app.use(notFoundHandler);

const server = app.listen(config.port, () => {
  console.log(`\n🎉 Skyward Journey Koa server running at http://localhost:${config.port}`);
  console.log(`   Reviews API: http://localhost:${config.port}/api/reviews`);
  console.log(`   Health check: http://localhost:${config.port}/api/health\n`);
});

// 优雅关闭
process.on('SIGINT', () => {
  server.close(() => process.exit(0));
});

export default app;
