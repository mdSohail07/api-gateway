const express = require("express");
const prisma = require("../config/prisma");

const router = express.Router();

// Admin authentication
router.use((req, res, next) => {
  const adminKey = req.headers["x-admin-key"];

  if (!process.env.ADMIN_API_KEY ||
      adminKey !== process.env.ADMIN_API_KEY) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized admin access"
    });
  }

  next();
});

// GET Analytics Summary
router.get("/analytics", async (req, res, next) => {
  try {
    const totalRequests = await prisma.usageLog.count();

    const successfulRequests = await prisma.usageLog.count({
      where: {
        statusCode: {
          gte: 200,
          lt: 400
        }
      }
    });

    const failedRequests = await prisma.usageLog.count({
      where: {
        statusCode: {
          gte: 400
        }
      }
    });

    const averageResponseTime = await prisma.usageLog.aggregate({
      _avg: {
        responseTimeMs: true
      }
    });

    const endpointStats = await prisma.usageLog.groupBy({
      by: ["endpoint"],
      _count: {
        _all: true
      }
    });

    res.json({
      success: true,
      analytics: {
        totalRequests,
        successfulRequests,
        failedRequests,
        averageResponseTimeMs:
          averageResponseTime._avg.responseTimeMs || 0,
        endpointStats
      }
    });

  } catch (error) {
    next(error);
  }
});

module.exports = router;