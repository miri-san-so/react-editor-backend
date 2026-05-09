const { WebSocketServer, WebSocket } = require("ws");
const crypto = require("crypto");

const CURSOR_COLORS = [
  "#00D4AA", "#FF4757", "#1E90FF", "#FF6348",
  "#FFC312", "#A855F7", "#12CBC4", "#FF3838",
  "#3742FA", "#2ED573", "#FF1493", "#00D2D3",
  "#F368E0", "#0ABF30", "#FF9F1A", "#5352ED",
];

const ANIMAL_NAMES = [
  "Otter", "Fox", "Owl", "Panda", "Koala", "Wolf",
  "Hawk", "Lynx", "Raven", "Seal", "Deer", "Finch",
  "Bison", "Crane", "Viper", "Newt", "Ibis", "Toad",
  "Heron", "Mink", "Shrew", "Quail", "Gecko", "Stoat",
];

/**
 * Picks a random element from an array.
 * @param {Array} arr - The array to pick from
 * @returns {*} A random element
 */
function pickRandom(arr) {
  try {
    return arr[Math.floor(Math.random() * arr?.length)];
  } catch (error) {
    return arr?.[0];
  }
}

/**
 * Broadcasts a message to all connected clients except the sender.
 * @param {WebSocketServer} wss - The WebSocket server
 * @param {WebSocket} sender - The client to exclude
 * @param {Object} data - The message payload
 */
function broadcast(wss, sender, data) {
  try {
    const message = JSON.stringify(data);
    for (const client of wss.clients) {
      if (client !== sender && client?.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    }
  } catch (error) {
    console.error("[cursors] broadcast failed:", error);
  }
}

/**
 * Attaches a WebSocket server to the existing HTTP server for cursor relay.
 * Each client gets a unique ID, random color, and random animal name.
 * Cursor positions are broadcast to all other connected clients in real time.
 * @param {import("http").Server} server - The HTTP server instance
 */
function setupCursorRelay(server) {
  try {
    const wss = new WebSocketServer({ server });
    const clients = new Map();

    wss.on("connection", (ws) => {
      try {
        const id = crypto.randomUUID();
        const color = pickRandom(CURSOR_COLORS);
        const name = pickRandom(ANIMAL_NAMES);
        clients.set(ws, { id, color, name });

        ws.send(JSON.stringify({ type: "welcome", id, color, name }));
        console.log(`[cursors] Client connected: ${name} (${id})`);

        ws.on("message", (raw) => {
          try {
            const data = JSON.parse(raw);
            const client = clients.get(ws);
            if (!client) return;

            broadcast(wss, ws, {
              type: "cursor",
              id: client.id,
              color: client.color,
              name: client.name,
              x: data?.x,
              y: data?.y,
            });
          } catch (error) {
            console.error("[cursors] message handling failed:", error);
          }
        });

        ws.on("close", () => {
          try {
            const client = clients.get(ws);
            if (client) {
              broadcast(wss, ws, { type: "remove", id: client.id });
              clients.delete(ws);
              console.log(`[cursors] Client disconnected: ${client.name} (${client.id})`);
            }
          } catch (error) {
            console.error("[cursors] close handling failed:", error);
          }
        });
      } catch (error) {
        console.error("[cursors] connection setup failed:", error);
      }
    });

    console.log("[cursors] WebSocket relay attached");
  } catch (error) {
    console.error("[cursors] setupCursorRelay failed:", error);
  }
}

module.exports = { setupCursorRelay };
