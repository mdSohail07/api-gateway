
require("dotenv").config();
const morgan = require("morgan");
const express = require("express");


const {
  createProxyMiddleware,
  responseInterceptor,
  fixRequestBody
} = require("http-proxy-middleware");

const rateLimiter = require("./middleware/rateLimiter");
const apiKeyAuth = require("./middleware/apiKeyAuth");

const validateProductUpdate = require("./middleware/productValidation");

const {
  cacheMiddleware,
  invalidateCache
} = require("./middleware/cacheMiddleware");

const redisClient = require("./config/redis");

const errorHandler = require("./middleware/errorHandler");

const app = express();
app.use(morgan("dev"));
const PORT = process.env.PORT || 3000;


// JSON BODY PARSER
app.use(express.json());
// TEST ERROR ROUTE
app.get("/test-error", (req, res, next) => {
  const error = new Error("Something went wrong!");

  error.statusCode = 500;

  next(error);
});

// ==================================
// USER SERVICE PROXY
// ==================================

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


// ==================================
// PRODUCT SERVICE PROXY
// ==================================

app.use(
  "/api/products",

  rateLimiter,
  apiKeyAuth,

  // ZOD REQUEST VALIDATION
  (req, res, next) => {
    if (req.method === "PUT") {
      return validateProductUpdate(req, res, next);
    }

    next();
  },

  // REDIS CACHE
  cacheMiddleware,

  createProxyMiddleware({
    target: "http://localhost:3002",
    changeOrigin: true,
    selfHandleResponse: true,

    pathRewrite: (path) =>
      path === "/" ? "/products" : `/products${path}`,

    on: {

      // FORWARD JSON BODY
      proxyReq: (proxyReq, req, res) => {
        fixRequestBody(proxyReq, req, res);
      },

      // RESPONSE INTERCEPTOR
      proxyRes: responseInterceptor(
        async (responseBuffer, proxyRes, req, res) => {
          const responseBody = responseBuffer.toString("utf8");

          // STORE GET RESPONSE IN REDIS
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

          // CACHE INVALIDATION
          if (
            ["PUT", "DELETE"].includes(req.method) &&
            proxyRes.statusCode >= 200 &&
            proxyRes.statusCode < 300
          ) {
            const productId = req.url.split("/").pop();

            await invalidateCache("cache:/api/products");

            await invalidateCache(
              `cache:/api/products/${productId}`
            );

            console.log("PRODUCT CACHE INVALIDATED");
          }

          return responseBody;
        }
      ),

      // PROXY ERROR HANDLING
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



// CENTRALIZED ERROR HANDLER
app.use(errorHandler);
// ==================================
// START SERVER
// ==================================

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
