require("dotenv").config();

const prisma = require("./config/prisma");

async function testAnalytics() {
  try {
    const logs = await prisma.usageLog.findMany({
      orderBy: {
        createdAt: "desc"
      }
    });

    console.table(logs);

    console.log("Total Analytics Records:", logs.length);

  } catch (error) {
    console.error("Analytics DB Error:", error.message);
  } finally {
    await prisma.$disconnect();
  }
}

testAnalytics();