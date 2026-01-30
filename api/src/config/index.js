const config = {
  app: {
    port: process.env.PORT || 3000,
    env: process.env.NODE_ENV || 'development',
  },
  db: {
    host: process.env.DB_HOST || '69.62.82.234',
    port: process.env.DB_PORT || 3306,
    database: process.env.DB_NAME || 'demo_exam',
    username: process.env.DB_USER || 'remote_user',
    password: process.env.DB_PASS || '',
  },
  redis: {
    host: process.env.REDIS_HOST || "@Codevocado#remote%1",
    port: process.env.REDIS_PORT || 6379,
  },
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET,
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    accessTtl: process.env.ACCESS_TOKEN_TTL || '15m',
    refreshTtl: process.env.REFRESH_TOKEN_TTL || '7d'
  }
};

module.exports = config;
