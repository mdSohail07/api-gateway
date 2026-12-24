
require("dotenv").config();

const prisma = require("./src/config/prisma");
const hashApiKey = require("./src/utils/apiKey");

async function migrateApiKeys() {
  try {
    const apiKeys = await prisma.apiKey.findMany({
      select: {
        id: true,
        key: true
      }
    });

    await prisma.$transaction(
      apiKeys.map((apiKey) =>
        prisma.apiKey.update({
          where: { id: apiKey.id },
          data: {
            key: hashApiKey(apiKey.key)
          }
        })
      )
    );

    console.log("API Keys migrated:", apiKeys.length);

  } catch (error) {
    console.error("Migration failed:", error.message);
  } finally {
    await prisma.$disconnect();
  }
}

migrateApiKeys();
