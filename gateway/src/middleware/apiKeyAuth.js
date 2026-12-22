
const prisma = require("../config/prisma");

async function apiKeyAuth(req, res, next) {
  try {
    const apiKey = req.headers["x-api-key"];

    if (!apiKey) {
      const error = new Error("API Key missing");
      error.statusCode = 401;
      return next(error);
    }

    const keyRecord = await prisma.apiKey.findUnique({
      where: {
        key: apiKey.trim()
      }
    });

    if (
      !keyRecord ||
      !keyRecord.isActive ||
      (keyRecord.expiresAt && keyRecord.expiresAt <= new Date())
    ) {
      const error = new Error(
        "Invalid, inactive, or expired API Key"
      );

      error.statusCode = 401;
      return next(error);
    }

    next();

  } catch (error) {
    next(error);
  }
}

module.exports = apiKeyAuth;
