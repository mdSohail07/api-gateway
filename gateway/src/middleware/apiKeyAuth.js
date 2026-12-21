
require("dotenv").config();

function apiKeyAuth(req, res, next) {
  const apiKey = req.headers["x-api-key"];

  if (!apiKey || apiKey !== process.env.API_KEY) {
    return res.status(401).json({
      message: "Invalid or missing API Key"
    });
  }

  next();
}

module.exports = apiKeyAuth;
