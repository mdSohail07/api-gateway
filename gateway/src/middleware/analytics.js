
const prisma = require("../config/prisma");

function analytics(req, res, next) {
  const startTime = Date.now();

  res.on("finish", async () => {
    try {
      const responseTimeMs = Date.now() - startTime;

      // API Key is already verified by apiKeyAuth middleware
      if (!req.apiKeyId) return;

      await prisma.usageLog.create({
        data: {
          apiKeyId: req.apiKeyId,
          method: req.method,
          endpoint: req.originalUrl,
          statusCode: res.statusCode,
          responseTimeMs
        }
      });

    } catch (error) {
      console.error("Analytics Error:", error.message);
    }
  });

  next();
}

module.exports = analytics;
