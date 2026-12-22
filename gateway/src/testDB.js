require("dotenv").config();

const prisma = require("./config/prisma");

async function testConnection() {
  try {
    await prisma.$connect();

    console.log("PostgreSQL connected through Prisma!");

    const result = await prisma.apiKey.findMany();

    console.log("API Keys:", result);

  } catch (error) {
    console.error("Database Error:", error.message);
  } finally {
    await prisma.$disconnect();
  }
}

testConnection();