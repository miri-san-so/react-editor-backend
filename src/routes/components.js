const express = require("express");
const {
  getAllComponents,
  getComponentById,
  insertComponent,
  updateComponent,
  deleteComponent,
} = require("../db/database");

const router = express.Router();

/**
 * GET /api/canvas
 * Returns all stored components as an array.
 * The frontend assembles these into the canvas-root wrapper.
 */
router.get("/canvas", (req, res) => {
  try {
    const records = getAllComponents();
    const components = records.map((record) => record?.component);
    res.json({ components });
  } catch (error) {
    console.error("[routes] GET /canvas failed:", error);
    res.status(500).json({ error: "Failed to fetch canvas components." });
  }
});

/**
 * POST /api/component
 * Stores a new component. Expects { component: {...} } in the body.
 * The component's `id` field is used as the primary key.
 */
router.post("/component", (req, res) => {
  try {
    const { component } = req?.body || {};

    if (!component || typeof component !== "object") {
      return res.status(400).json({ error: "Request body must include a 'component' object." });
    }

    if (!component?.id || typeof component.id !== "string") {
      return res.status(400).json({ error: "Component must have a string 'id' field." });
    }

    if (!component?.type || typeof component.type !== "string") {
      return res.status(400).json({ error: "Component must have a string 'type' field." });
    }

    const existing = getComponentById(component.id);
    if (existing) {
      return res.status(409).json({ error: `Component with id '${component.id}' already exists.` });
    }

    const record = insertComponent(component.id, component);
    res.status(201).json({ id: record?.id, component: record?.component });
  } catch (error) {
    console.error("[routes] POST /component failed:", error);
    res.status(500).json({ error: "Failed to store component." });
  }
});

/**
 * PUT /api/component/:id
 * Updates an existing component. Expects { component: {...} } in the body.
 */
router.put("/component/:id", (req, res) => {
  try {
    const { id } = req?.params || {};
    const { component } = req?.body || {};

    if (!component || typeof component !== "object") {
      return res.status(400).json({ error: "Request body must include a 'component' object." });
    }

    const record = updateComponent(id, component);
    if (!record) {
      return res.status(404).json({ error: `Component with id '${id}' not found.` });
    }

    res.json({ id: record?.id, component: record?.component });
  } catch (error) {
    console.error("[routes] PUT /component/:id failed:", error);
    res.status(500).json({ error: "Failed to update component." });
  }
});

/**
 * DELETE /api/component/:id
 * Deletes a component by its ID.
 */
router.delete("/component/:id", (req, res) => {
  try {
    const { id } = req?.params || {};
    const deleted = deleteComponent(id);

    if (!deleted) {
      return res.status(404).json({ error: `Component with id '${id}' not found.` });
    }

    res.json({ message: "Component deleted.", id });
  } catch (error) {
    console.error("[routes] DELETE /component/:id failed:", error);
    res.status(500).json({ error: "Failed to delete component." });
  }
});

module.exports = router;
