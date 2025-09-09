let wss;

function initWebSocket(server) {
  const { Server } = require("ws");
  wss = new Server({ server, path: "/ws" });

  wss.on("connection", (ws) => {
    console.log("✅ Dashboard connected via WebSocket");
  });
}

function sendRealtimeUpdate(data) {
  if (!wss) return;
  wss.clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(JSON.stringify(data));
    }
  });
}

module.exports = { initWebSocket, sendRealtimeUpdate };
