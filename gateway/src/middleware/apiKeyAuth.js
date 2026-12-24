
const prisma = require("../config/prisma");
const hashApiKey = require("../utils/apiKey");

async function apiKeyAuth(req, res, next) {
  try {
    const apiKey = req.headers["x-api-key"];

    if (!apiKey) {
      const error = new Error("API Key missing");
      error.statusCode = 401;
      return next(error);
    }

    const keyHash = hashApiKey(apiKey);

    const keyRecord = await prisma.apiKey.findUnique({
      where: {
        key: keyHash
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

    req.apiKeyId = keyRecord.id;

    next();

  } catch (error) {
    next(error);
  }
}

module.exports = apiKeyAuth;
