import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages（https://nomeshikoki.github.io/fullcourse-koi/）で公開するため、相対パスで出力する
export default defineConfig({
  base: './',
  plugins: [react()],
});
