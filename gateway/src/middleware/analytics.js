const prisma = require("../config/prisma");

function analytics(req, res, next) {
  const startTime = Date.now();

  res.on("finish", async () => {
    try {
      const responseTimeMs = Date.now() - startTime;

      const apiKey = req.headers["x-api-key"];

      if (!apiKey) return;

      const keyRecord = await prisma.apiKey.findUnique({
        where: {
          key: apiKey.trim()
        },
        select: {
          id: true
        }
      });

      if (!keyRecord) return;

      await prisma.usageLog.create({
        data: {
          apiKeyId: keyRecord.id,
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