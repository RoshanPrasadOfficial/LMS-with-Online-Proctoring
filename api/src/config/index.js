require('dotenv').config();

const config = {
  app: {
    port: process.env.PORT || 5000,
    env: process.env.NODE_ENV || 'development',
  },
  db: {
    host: process.env.DB_HOST || '69.62.82.234',
    port: process.env.DB_PORT || 3306,
    database: process.env.DB_NAME || 'demo_exam',
    username: process.env.DB_USER || 'remote_user',
    password: process.env.DB_PASS || '@Codevocado#remote%1',
  },
  redis: {
    host: process.env.REDIS_HOST || '69.62.82.234',
    port: process.env.REDIS_PORT || 6379,
  },
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET,
    refreshSecret: process.env.JWT_REFRESH_SECRET,
    accessTtl: process.env.ACCESS_TOKEN_TTL || '15m',
    refreshTtl: process.env.REFRESH_TOKEN_TTL || '7d'
  }
};

module.exports = {
  db: {
    host: process.env.DB_HOST,
    username: process.env.DB_USER,
    password: process.env.DB_PASS, // Make sure this key matches your .env key!
    database: process.env.DB_NAME,
    port: process.env.DB_PORT || 3306,
  },
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET || 'fallback_secret_if_env_fails',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'fallback_refresh_if_env_fails',
    accessExpiration: '15m',
    refreshExpiration: '7d'
  }
};
