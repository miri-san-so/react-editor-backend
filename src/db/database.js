const Database = require("better-sqlite3");
const path = require("path");

const DB_PATH = path.join(__dirname, "../../data/editor.db");

let db;

/**
 * Initializes the SQLite database connection and creates tables if needed.
 * @returns {Database} The database instance
 */
function initDatabase() {
  try {
    db = new Database(DB_PATH);
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");

    db.exec(`
      CREATE TABLE IF NOT EXISTS components (
        id TEXT PRIMARY KEY,
        data TEXT NOT NULL,
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now'))
      )
    `);

    return db;
  } catch (error) {
    console.error("[database] Failed to initialize database:", error);
    throw error;
  }
}

/**
 * Returns all stored components as parsed JSON objects.
 * @returns {Object[]} Array of component tree nodes
 */
function getAllComponents() {
  try {
    const rows = db.prepare("SELECT id, data, created_at, updated_at FROM components ORDER BY created_at ASC").all();
    return rows.map((row) => ({
      id: row.id,
      component: JSON.parse(row.data),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));
  } catch (error) {
    console.error("[database] getAllComponents failed:", error);
    throw error;
  }
}

/**
 * Retrieves a single component by ID.
 * @param {string} componentId - The component's root node ID
 * @returns {Object|null} The component record or null if not found
 */
function getComponentById(componentId) {
  try {
    const row = db.prepare("SELECT id, data, created_at, updated_at FROM components WHERE id = ?").get(componentId);
    if (!row) return null;
    return {
      id: row.id,
      component: JSON.parse(row.data),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  } catch (error) {
    console.error("[database] getComponentById failed:", error);
    throw error;
  }
}

/**
 * Inserts a new component into the database.
 * @param {string} componentId - The component's root node ID
 * @param {Object} componentData - The full component tree node
 * @returns {Object} The inserted record
 */
function insertComponent(componentId, componentData) {
  try {
    const dataJson = JSON.stringify(componentData);
    db.prepare("INSERT INTO components (id, data) VALUES (?, ?)").run(componentId, dataJson);
    return getComponentById(componentId);
  } catch (error) {
    console.error("[database] insertComponent failed:", error);
    throw error;
  }
}

/**
 * Updates an existing component in the database.
 * @param {string} componentId - The component's root node ID
 * @param {Object} componentData - The updated component tree node
 * @returns {Object|null} The updated record or null if not found
 */
function updateComponent(componentId, componentData) {
  try {
    const dataJson = JSON.stringify(componentData);
    const result = db.prepare(
      "UPDATE components SET data = ?, updated_at = datetime('now') WHERE id = ?"
    ).run(dataJson, componentId);

    if (result.changes === 0) return null;
    return getComponentById(componentId);
  } catch (error) {
    console.error("[database] updateComponent failed:", error);
    throw error;
  }
}

/**
 * Deletes a component from the database.
 * @param {string} componentId - The component's root node ID
 * @returns {boolean} True if the component was deleted, false if not found
 */
function deleteComponent(componentId) {
  try {
    const result = db.prepare("DELETE FROM components WHERE id = ?").run(componentId);
    return result.changes > 0;
  } catch (error) {
    console.error("[database] deleteComponent failed:", error);
    throw error;
  }
}

/**
 * Closes the database connection gracefully.
 */
function closeDatabase() {
  try {
    if (db) {
      db.close();
    }
  } catch (error) {
    console.error("[database] closeDatabase failed:", error);
  }
}

module.exports = {
  initDatabase,
  getAllComponents,
  getComponentById,
  insertComponent,
  updateComponent,
  deleteComponent,
  closeDatabase,
};
