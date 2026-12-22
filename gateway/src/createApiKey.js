
require("dotenv").config();

const crypto = require("crypto");
const prisma = require("./config/prisma");

async function createApiKey() {
  try {
    const apiKey = crypto.randomBytes(32).toString("hex");

    const savedKey = await prisma.apiKey.create({
      data: {
        name: "Temporary Application",
        key: apiKey,
        expiresAt: new Date(Date.now() + 60 * 1000)
      }
    });

    console.log("API Key Created!");
    console.log("Name:", savedKey.name);
    console.log("API Key:", savedKey.key);
    console.log("Expires At:", savedKey.expiresAt);

  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await prisma.$disconnect();
  }
}

createApiKey();
