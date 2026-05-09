const { getAllComponents, insertComponent } = require("./database");

/**
 * Default Milarepa component used to seed an empty database.
 * @type {Object}
 */
const defaultComponent = {
  id: "node-1",
  type: "container",
  tag: "div",
  label: "Home Component",
  styles: {
    position: "relative",
    width: "calc(100% - 40px)",
    maxWidth: "1420px",
    aspectRatio: "1420 / 780",
    maxHeight: "calc(100% - 40px)",
    borderRadius: "24px",
    overflow: "hidden",
    backgroundImage: "url('/assets/home-component/milarepa.jpg')",
    backgroundSize: "cover",
    backgroundPosition: "center",
  },
  children: [
    {
      id: "node-2",
      type: "text",
      tag: "p",
      label: "The Murderer Who Reached Enlightenment",
      content: "The Murderer Who\nReached Enlightenment",
      styles: {
        position: "absolute",
        top: "56px",
        left: "50px",
        color: "#ffffff",
        fontSize: "32px",
        fontFamily: "'Walter Turncoat', cursive",
        fontWeight: "400",
        fontStyle: "normal",
        textDecoration: "none",
        textAlign: "left",
        opacity: 1,
        margin: "0",
        padding: "0",
        whiteSpace: "pre-line",
        lineHeight: "normal",
        letterSpacing: "-0.96px",
        width: "361px",
      },
    },
    {
      id: "node-3",
      type: "text",
      tag: "h1",
      label: "Jetsun Milarepa",
      content: "JETSUN\nMILAREPA",
      styles: {
        position: "absolute",
        bottom: "50px",
        left: "50px",
        color: "#ffffff",
        fontSize: "175px",
        fontFamily: "'Pirata One', cursive",
        fontWeight: "400",
        fontStyle: "normal",
        textDecoration: "none",
        textAlign: "left",
        opacity: 1,
        margin: "0",
        padding: "0",
        whiteSpace: "pre-line",
        lineHeight: "1",
      },
    },
  ],
};

/**
 * Seeds the database with the default component if the components table is empty.
 * Safe to call on every server start — only inserts when no components exist.
 */
function seedDatabase() {
  try {
    const existing = getAllComponents();
    if (existing?.length > 0) {
      console.log("[seed] Database already has components, skipping seed");
      return;
    }

    insertComponent(defaultComponent.id, defaultComponent);
    console.log("[seed] Database seeded with default component");
  } catch (error) {
    console.error("[seed] Failed to seed database:", error);
  }
}

module.exports = { seedDatabase };
