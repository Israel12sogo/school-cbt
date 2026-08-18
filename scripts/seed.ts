import { seedIfEmpty } from "../src/lib/seed";
import { getClient } from "../src/lib/db";

async function main() {
  getClient();
  await seedIfEmpty();
  console.log("Database seeded successfully!");
  console.log("");
  console.log("Default credentials:");
  console.log("  Admin:   admin / admin123");
  console.log("  Student: student001 / student123");
}

main().catch(console.error);
