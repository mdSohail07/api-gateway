
require("dotenv").config();

const prisma = require("./config/prisma");

async function deleteApiKey() {
  try {
    const result = await prisma.apiKey.deleteMany({
      where: {
        name: "My First Application"
      }
    });

    console.log("Keys deleted:", result.count);

  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await prisma.$disconnect();
  }
}

deleteApiKey();
