module.exports = {
  apps: [{
    name: 'photowite-backend',
    script: 'dist/index.js',
    cwd: '/root/photowite/backend',
    env: {
      NODE_ENV: 'production',
      DATABASE_URL: 'postgresql://photowite:photowite123@localhost:5432/photowite',
      JWT_SECRET: 'your-super-secret-jwt-key-change-in-production',
      JWT_EXPIRES_IN: '7d',
      PORT: 3000,
      MINIO_ENDPOINT: 'localhost',
      MINIO_PORT: '9000',
      MINIO_ACCESS_KEY: 'minioadmin',
      MINIO_SECRET_KEY: 'minioadmin',
      MINIO_BUCKET: 'photowite',
      MINIO_USE_SSL: 'false',
      MINIO_PUBLIC_URL: 'https://photovote.ru/storage',
      SMS_RU_API_ID: '',
      SMS_RU_TEST_MODE: 'true'
    },
    instances: 1,
    autorestart: true,
    watch: false,
    max_memory_restart: '500M'
  }]
}
