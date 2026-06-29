/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  // 相対パスで出力する。Cloudflare Pages でも、Wallpaper Engine の
  // ローカル Web wallpaper（file:// 読み込み）でもそのまま動くようにするため。
  base: './',
  plugins: [react()],
  server: {
    // Cloudflare Pages / 本番では未使用。プレビュー環境が割り当てる PORT を尊重する。
    port: process.env.PORT ? Number(process.env.PORT) : 5173,
  },
  test: {
    globals: true,
    environment: 'node',
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
  },
})
