require('dotenv').config();

const config = {
  db: {
    host: process.env.DB_HOST,
    username: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT || 3306,
  },
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET || 'any_random_string_for_now',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'another_random_string',
    accessExpiration: '1h',
    refreshExpiration: '7d'
  }
};

module.exports = config;
