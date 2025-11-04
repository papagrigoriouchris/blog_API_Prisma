import fs from "node:fs/promises";
import path from "node:path";

export const LOG_FILE = path.resolve(process.cwd(), "blog_activity.log");

export async function logActivity(message) {
  const line = `[${new Date().toISOString()}] ${message}\n`;
  try {
    await fs.appendFile(LOG_FILE, line, { encoding: "utf8" });
  } catch (err) {
    console.error("❌ Failed to write activity log:", err);
  }
}
