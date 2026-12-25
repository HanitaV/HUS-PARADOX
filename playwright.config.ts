import { defineConfig, devices } from '@playwright/test';

/** Mỗi lượt chạy một cổng và một thư mục build, để nhiều người cùng chạy không giẫm nhau. Tiến trình con thừa hưởng biến này. */
process.env.E2E_PORT ??= String(4300 + (process.pid % 600));
const PORT = Number(process.env.E2E_PORT);
/** Bản build riêng: dev server tự tải lại trang mỗi khi có tệp nội dung đổi, làm hỏng phép thử. */
const OUT = `node_modules/.e2e/${PORT}`;
export default defineConfig({
  testDir: 'e2e',
  timeout: 60_000,
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    ...devices['Desktop Chrome'],
    baseURL: `http://localhost:${PORT}`,
    viewport: { width: 1440, height: 810 },
  },
  webServer: {
    command: `npx vite build --outDir ${OUT} --emptyOutDir --logLevel warn && npx vite preview --outDir ${OUT} --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
