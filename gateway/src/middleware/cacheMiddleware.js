const redisClient = require("../config/redis");

async function cacheMiddleware(req, res, next) {
  if (req.method !== "GET") {
    return next();
  }

  try {
    const cacheKey = `cache:${req.originalUrl}`;

    const cachedData = await redisClient.get(cacheKey);

    if (cachedData) {
      console.log("CACHE HIT:", cacheKey);

      res.setHeader("Content-Type", "application/json");
      return res.status(200).send(cachedData);
    }

    console.log("CACHE MISS:", cacheKey);

    req.cacheKey = cacheKey;
    next();

  } catch (error) {
    console.error("Cache Error:", error.message);
    next();
  }
}

async function invalidateCache(key) {
  try {
    await redisClient.del(key);
    console.log("CACHE INVALIDATED:", key);
  } catch (error) {
    console.error("Cache Invalidation Error:", error.message);
  }
}

module.exports = {
  cacheMiddleware,
  invalidateCache
};