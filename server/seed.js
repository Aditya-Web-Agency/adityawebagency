import "dotenv/config";
import { connectDB } from "./config/db.js";
import { seedInitialData } from "./utils/seedData.js";

await connectDB();
await seedInitialData();
console.log("[SEED] Done.");
process.exit(0);
