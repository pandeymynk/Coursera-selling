const fs = require("fs");
const path = require("path");
const dir = path.resolve(__dirname, "..", "frontend");
try {
  fs.rmSync(dir, { recursive: true, force: true });
  console.log("removed", dir);
} catch (e) {
  console.error("failed to remove", dir, e.message);
  process.exit(1);
}
