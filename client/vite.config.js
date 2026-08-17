import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  // 部署到 www.prina.site/BT 子路径：构建产物中所有资源引用带上 /BT/ 前缀
  base: '/BT/',

  plugins: [react()],

  server: {
    port: 5173,
    // 将 /bt 请求代理到 Koa 后端（去掉 /bt 前缀，转发到 /api 原路径）
    proxy: {
      '/bt': {
        target: 'http://localhost:3101',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/bt/, ''),
      },
    },
  },

  preview: {
    // vite preview 不继承 server.proxy，需单独配置，保证本地预览 API 可用
    proxy: {
      '/bt': {
        target: 'http://localhost:3101',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/bt/, ''),
      },
    },
  },
});
