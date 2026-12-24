
const crypto = require("crypto");

function hashApiKey(apiKey) {
  return crypto
    .createHash("sha256")
    .update(apiKey.trim())
    .digest("hex");
}

module.exports = hashApiKey;
