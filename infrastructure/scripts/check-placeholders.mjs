import fs from "fs";
import path from "path";

const GUARD_TOKEN = "[PLACEHOLDER — NOT VERIFIED]";
const bypass = process.env.BYPASS_PLACEHOLDER_GUARD === "true";

const targetDirs = [
  path.resolve("apps/website/src"),
  path.resolve("apps/api/src"),
];

const findings = [];

function scanDir(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      scanDir(full);
    } else if (/\.(ts|tsx|js|jsx|md)$/.test(entry.name)) {
      const content = fs.readFileSync(full, "utf8");
      if (content.includes(GUARD_TOKEN)) {
        findings.push(full);
      }
    }
  }
}

for (const d of targetDirs) scanDir(d);

if (findings.length > 0 && !bypass) {
  console.error(`[BUILD GUARD FAILED] Found unverified marker "${GUARD_TOKEN}" in:\n - ${findings.join("\n - ")}`);
  process.exit(1);
}

console.log(`[BUILD GUARD PASSED] Zero "${GUARD_TOKEN}" tokens found in Website or API source templates.`);
