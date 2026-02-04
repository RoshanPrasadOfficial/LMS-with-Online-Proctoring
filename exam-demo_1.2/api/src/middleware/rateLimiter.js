const { LRUCache } = require('lru-cache');

// Create cache: 1-minute window per IP
const cache = new LRUCache({
  max: 5000,              // max IPs stored
  ttl: 1000 * 60,         // 1 minute
  allowStale: false,
  updateAgeOnGet: false,
});

module.exports = (req, res, next) => {
  const key =
    req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
    req.socket.remoteAddress ||
    req.ip;

  let entry = cache.get(key);

  if (!entry) {
    entry = { count: 1 };
    cache.set(key, entry);
    return next();
  }

  entry.count += 1;
  cache.set(key, entry);

  if (entry.count > 200) {
    return res.status(429).json({
      error: 'Too many requests. Please try again later.',
    });
  }

  next();
};
