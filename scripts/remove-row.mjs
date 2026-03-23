/**
 * Remove isPremium and isRecommended from all documents in the templates collection.
 * Run: npm run remove-row
 * (uses .env.local for MONGODB_URI)
 */

import mongoose from "mongoose";
import connectDB from "../src/lib/db.js";

async function run() {
  await connectDB();

  const db = mongoose.connection.db;
  if (!db) {
    throw new Error("No database connection");
  }

  const collection = db.collection("templates");
  const result = await collection.updateMany(
    {},
    { $unset: { isPremium: "", isRecommended: "" } }
  );
  console.log(result);

  console.log("Templates collection:");
  console.log("  Matched:", result.matchedCount);
  console.log("  Modified:", result.modifiedCount);

  await mongoose.disconnect();
  console.log("Done. Disconnected.");
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
