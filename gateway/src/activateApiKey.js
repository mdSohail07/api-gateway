
require("dotenv").config();

const prisma = require("./config/prisma");

async function activateApiKey() {
  try {
    const result = await prisma.apiKey.updateMany({
      where: {
        name: "My First Application"
      },
      data: {
        isActive: true
      }
    });

    console.log("Keys activated:", result.count);

  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await prisma.$disconnect();
  }
}

activateApiKey();
