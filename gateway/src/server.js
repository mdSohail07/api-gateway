
require("dotenv").config();

const express = require("express");
const morgan = require("morgan");

const {
  createProxyMiddleware,
  responseInterceptor,
  fixRequestBody
} = require("http-proxy-middleware");

const createRateLimiter = require("./middleware/rateLimiter");
const apiKeyAuth = require("./middleware/apiKeyAuth");
const analytics = require("./middleware/analytics");
const getNextServer = require("./middleware/loadBalancer");

const {
  cacheMiddleware,
  invalidateCache
} = require("./middleware/cacheMiddleware");

const validateProductUpdate = require("./middleware/productValidation");
const errorHandler = require("./middleware/errorHandler");

const redisClient = require("./config/redis");
const analyticsRoutes = require("./routes/analyticsRoutes");

const app = express();
const PORT = process.env.PORT || 3000;

// Global Middleware
app.use(express.json());
app.use(morgan("dev"));

// Gateway Health Check
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    service: "API Gateway"
  });
});

// Admin Analytics
app.use("/admin", analyticsRoutes);

// Start Gateway
async function startServer() {
  try {
    if (!redisClient.isOpen) {
      await redisClient.connect();
    }

    console.log("Redis Connected!");

    const rateLimiter = createRateLimiter();

    // USER SERVICE - LOAD BALANCED API V1
    app.use(
      "/api/v1/users",
      rateLimiter,
      apiKeyAuth,
      analytics,
      createProxyMiddleware({
        router: getNextServer,
        changeOrigin: true,

        pathRewrite: {
          "^/": "/users/"
        },

        on: {
          proxyReq: (proxyReq, req, res) => {
            fixRequestBody(proxyReq, req, res);
          },

          error: (err, req, res) => {
            console.error("User Service Error:", err.message);

            if (!res.headersSent) {
              res.writeHead(503, {
                "Content-Type": "application/json"
              });

              res.end(JSON.stringify({
                message: "User Service Unavailable"
              }));
            }
          }
        }
      })
    );

    // PRODUCT SERVICE - API V1
    app.use(
      "/api/v1/products",
      rateLimiter,
      apiKeyAuth,
      analytics,

      (req, res, next) => {
        if (req.method === "PUT") {
          return validateProductUpdate(req, res, next);
        }

        next();
      },

      cacheMiddleware,

      createProxyMiddleware({
        target:
          process.env.PRODUCT_SERVICE_URL ||
          "http://product-service:3002",

        changeOrigin: true,
        selfHandleResponse: true,

        pathRewrite: {
          "^/": "/products/"
        },

        on: {
          proxyReq: (proxyReq, req, res) => {
            fixRequestBody(proxyReq, req, res);
          },

          proxyRes: responseInterceptor(
            async (responseBuffer, proxyRes, req, res) => {
              const responseBody = responseBuffer.toString("utf8");

              // Store GET response in Redis
              if (
                req.method === "GET" &&
                proxyRes.statusCode === 200 &&
                req.cacheKey
              ) {
                await redisClient.setEx(
                  req.cacheKey,
                  60,
                  responseBody
                );

                console.log("CACHE STORED:", req.cacheKey);
              }

              // Invalidate cache after POST, PUT or DELETE
              if (
                ["POST", "PUT", "DELETE"].includes(req.method) &&
                proxyRes.statusCode >= 200 &&
                proxyRes.statusCode < 300
              ) {
                // Invalidate product collection cache
                await invalidateCache(
                  "cache:/api/v1/products"
                );

                // Invalidate individual product cache
                if (["PUT", "DELETE"].includes(req.method)) {
                  const productId = req.url.split("/").pop();

                  await invalidateCache(
                    `cache:/api/v1/products/${productId}`
                  );
                }

                console.log("PRODUCT CACHE INVALIDATED");
              }

              return responseBody;
            }
          ),

          error: (err, req, res) => {
            console.error("Product Service Error:", err.message);

            if (!res.headersSent) {
              res.writeHead(503, {
                "Content-Type": "application/json"
              });

              res.end(JSON.stringify({
                message: "Product Service Unavailable"
              }));
            }
          }
        }
      })
    );

    // Centralized Error Handler
    app.use(errorHandler);

    // Start Gateway
    app.listen(PORT, () => {
      console.log(`API Gateway running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
}

startServer();
