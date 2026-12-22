require("dotenv").config();

const prisma = require("./config/prisma");

async function deactivateApiKey() {
  try {
    const result = await prisma.apiKey.updateMany({
      where: {
        name: "My First Application"
      },
      data: {
        isActive: false
      }
    });

    console.log("Keys deactivated:", result.count);

  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await prisma.$disconnect();
  }
}

deactivateApiKey();