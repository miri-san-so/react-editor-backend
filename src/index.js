const express = require("express");
const cors = require("cors");
const compression = require("compression");
const { initDatabase, closeDatabase } = require("./db/database");
const { seedDatabase } = require("./db/seed");
const { setupCursorRelay } = require("./cursors");
const componentRoutes = require("./routes/components");

const PORT = process.env.PORT || 3001;

const app = express();

// Middleware
app.use(cors());
app.use(compression());
app.use(express.json({ limit: "50mb" }));

// Routes
app.use("/api", componentRoutes);

/**
 * Health check endpoint.
 */
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

/**
 * Starts the Express server after initializing the database.
 */
function startServer() {
  try {
    initDatabase();
    seedDatabase();
    console.log("[server] Database initialized");

    const server = app.listen(PORT, () => {
      console.log(`[server] Running on http://localhost:${PORT}`);
    });

    setupCursorRelay(server);
  } catch (error) {
    console.error("[server] Failed to start:", error);
    process.exit(1);
  }
}

/**
 * Graceful shutdown handler.
 */
function handleShutdown() {
  console.log("\n[server] Shutting down...");
  closeDatabase();
  process.exit(0);
}

process.on("SIGINT", handleShutdown);
process.on("SIGTERM", handleShutdown);

startServer();
