// Very simple in-memory cache. Each item expires after some time (TTL).
const TTL = Number(process.env.CACHE_TTL_MS) || 60 * 1000;
const store = {};

exports.getCache = (key) => {
  const item = store[key];
  if (!item) return null;
  // remove the item if it is too old
  if (Date.now() > item.expiresAt) {
    delete store[key];
    return null;
  }
  return item.value;
};

exports.setCache = (key, value) => {
  store[key] = { value, expiresAt: Date.now() + TTL };
};

exports.clearCache = () => {
  Object.keys(store).forEach((key) => delete store[key]);
};
