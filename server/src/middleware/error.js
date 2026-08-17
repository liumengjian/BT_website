/**
 * 全局错误处理中间件
 * 捕获未处理异常，返回统一错误结构，避免服务崩溃。
 */
export async function errorHandler(ctx, next) {
  try {
    await next();
  } catch (err) {
    console.error('[server] Unhandled error:', err);
    ctx.status = err.status || 500;
    ctx.body = {
      code: ctx.status,
      message: err.expose ? err.message : 'Internal server error',
    };
  }
}

/** 404 兜底 */
export async function notFoundHandler(ctx) {
  ctx.status = 404;
  ctx.body = { code: 404, message: 'Not found' };
}
