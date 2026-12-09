import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    let val = trimmed.slice(eqIndex + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvLocal();

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI not found in .env.local");
  process.exit(1);
}

await mongoose.connect(uri);
const db = mongoose.connection.db;
const collection = db.collection("branchcoordinators");

const allAgents = await collection.find({}).sort({ createdAt: 1 }).toArray();
const usedCodes = new Set(
  allAgents.map((a) => a.employeeCode).filter((c) => typeof c === "string" && c.trim().length > 0)
);

let nextNum = 1;
let updatedCount = 0;

for (const agent of allAgents) {
  if (agent.employeeCode && String(agent.employeeCode).trim().length > 0) {
    continue;
  }
  let code = "";
  while (true) {
    code = `SPN-AGT-${String(nextNum).padStart(3, "0")}`;
    nextNum += 1;
    if (!usedCodes.has(code)) {
      usedCodes.add(code);
      break;
    }
  }
  await collection.updateOne(
    { _id: agent._id },
    { $set: { employeeCode: code } }
  );
  console.log(`Updated ${agent.fullName} (${agent._id}) -> ${code}`);
  updatedCount += 1;
}

console.log(`Done. Total agents: ${allAgents.length}, Updated: ${updatedCount}`);
await mongoose.disconnect();
