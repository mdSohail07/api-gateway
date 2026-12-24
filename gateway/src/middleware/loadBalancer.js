const axios = require("axios");

const servers = (
  process.env.USER_SERVICE_URLS ||
  "http://localhost:3001,http://localhost:3003"
).split(",");

let currentIndex = 0;

async function getNextServer() {
  for (let i = 0; i < servers.length; i++) {
    const server = servers[currentIndex].trim();

    currentIndex = (currentIndex + 1) % servers.length;

    try {
      await axios.get(`${server}/health`);

      console.log("Healthy Server Selected:", server);

      return server;
    } catch (error) {
      console.log("Unhealthy Server Skipped:", server);
    }
  }

  throw new Error("All User Service instances are unavailable");
}

module.exports = getNextServer;