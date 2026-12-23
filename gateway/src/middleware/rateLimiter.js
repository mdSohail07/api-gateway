
const rateLimit = require("express-rate-limit");
const { RedisStore } = require("rate-limit-redis");
const redisClient = require("../config/redis");

function createRateLimiter() {
  return rateLimit({
    windowMs: 60 * 1000,
    limit: 5,

    store: new RedisStore({
      sendCommand: (...args) => redisClient.sendCommand(args),
    }),

    message: {
      message: "Too many requests. Try again later."
    },

    standardHeaders: "draft-8",
    legacyHeaders: false
  });
}

module.exports = createRateLimiter;
