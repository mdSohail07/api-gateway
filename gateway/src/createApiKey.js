
require("dotenv").config();

const crypto = require("crypto");
const prisma = require("./config/prisma");
const hashApiKey = require("./utils/apiKey");

async function createApiKey() {
  try {
    const apiKey = crypto.randomBytes(32).toString("hex");
    const keyHash = hashApiKey(apiKey);

    const savedKey = await prisma.apiKey.create({
      data: {
        name: "Temporary Application",
        key: keyHash,
        expiresAt: new Date(Date.now() + 60 * 1000)
      }
    });

    console.log("API Key Created!");
    console.log("Name:", savedKey.name);
    console.log("API Key:", apiKey);
    console.log("Expires At:", savedKey.expiresAt);
    console.log("Save this key securely. It cannot be retrieved later.");

  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await prisma.$disconnect();
  }
}

createApiKey();
