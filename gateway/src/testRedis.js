const redisClient = require("./config/redis");

async function connectRedis() {
  await redisClient.connect();

  console.log("Redis Connected!");

  await redisClient.set("test", "Hello Redis");

  const result = await redisClient.get("test");

  console.log(result);

  await redisClient.quit();
}

connectRedis();