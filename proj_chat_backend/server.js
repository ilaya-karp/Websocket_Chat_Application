const WebSocket = require("ws");

const wss = new WebSocket.Server({ port: 8080 });

let clients = new Map();

function broadcast(data) {
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify(data));
    }
  });
}

wss.on("connection", (ws) => {
  ws.on("message", (msg) => {
    const data = JSON.parse(msg);

    if (data.type === "join") {
      clients.set(ws, data.username);

      broadcast({
        type: "notification",
        message: `${data.username} joined the chat`,
        online: clients.size
      });
    }

    if (data.type === "message") {
      broadcast({
        type: "message",
        username: clients.get(ws),
        message: data.message
      });
    }
  });

  ws.on("close", () => {
    const username = clients.get(ws);
    clients.delete(ws);

    if (username) {
      broadcast({
        type: "notification",
        message: `${username} left the chat`,
        online: clients.size
      });
    }
  });
});

console.log("WebSocket server running on ws://localhost:8080");
