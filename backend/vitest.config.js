import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    testTimeout: 30000,
    hookTimeout: 60000,
    pool: 'forks',
    singleFork: true,
    env: {
      NODE_ENV: 'test',
      JWT_SECRET: 'careertrack-vitest-super-secret-jwt-key-2026',
      CLIENT_URL: 'http://localhost:5173',
    },
  },
});
