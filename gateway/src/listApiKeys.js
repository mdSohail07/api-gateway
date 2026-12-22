
require("dotenv").config();

const prisma = require("./config/prisma");

async function listApiKeys() {
  try {
    const apiKeys = await prisma.apiKey.findMany({
      select: {
        id: true,
        name: true,
        isActive: true,
        createdAt: true,
        expiresAt: true
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    console.log("Total API Keys:", apiKeys.length);
    console.table(apiKeys);

  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await prisma.$disconnect();
  }
}

listApiKeys();
