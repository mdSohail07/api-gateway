
require("dotenv").config();

const express = require("express");

const {
  createProxyMiddleware,
  responseInterceptor
} = require("http-proxy-middleware");

const rateLimiter = require("./middleware/rateLimiter");
const apiKeyAuth = require("./middleware/apiKeyAuth");
const cacheMiddleware = require("./middleware/cacheMiddleware");
const redisClient = require("./config/redis");

const app = express();

app.use(express.json());

const PORT = process.env.PORT || 3000;

// USER SERVICE PROXY
app.use(
  "/api/users",
  rateLimiter,
  apiKeyAuth,
  createProxyMiddleware({
    target: "http://localhost:3001",
    changeOrigin: true,

    pathRewrite: (path) =>
      path === "/" ? "/users" : `/users${path}`,

    on: {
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

// PRODUCT SERVICE PROXY WITH REDIS CACHING
app.use(
  "/api/products",
  rateLimiter,
  apiKeyAuth,
  cacheMiddleware,
  createProxyMiddleware({
    target: "http://localhost:3002",
    changeOrigin: true,
    selfHandleResponse: true,

    pathRewrite: (path) =>
      path === "/" ? "/products" : `/products${path}`,

    on: {
      proxyRes: responseInterceptor(
        async (responseBuffer, proxyRes, req, res) => {

          const responseBody = responseBuffer.toString("utf8");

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

// START SERVER AFTER REDIS CONNECTION
async function startServer() {
  try {
    if (!redisClient.isOpen) {
      await redisClient.connect();
    }

    console.log("Redis Connected!");

    app.listen(PORT, () => {
      console.log(`API Gateway running on port ${PORT}`);
    });

  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
}

startServer();
