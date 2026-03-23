import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import {
  SAMPLE_UTILITY_BILLS,
  SAMPLE_USER_TAGS,
  SAMPLE_NOTIFICATION_SETTINGS,
  SAMPLE_BILL_TAG_CONNECTIONS,
  BULK_SAMPLE_BILLS,
  BULK_BILL_TAG_CONNECTIONS,
} from "./sample-data";
import { DEMO_USER_ID } from "./constants";

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL environment variable is not set");
}

const pool = new Pool({ connectionString: databaseUrl });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function resetDemoUser() {
  console.log("Resetting demo user data...");

  // Delete all demo user data in foreign-key-safe order
  await prisma.notificationQueue.deleteMany({ where: { userId: DEMO_USER_ID } });
  await prisma.notificationSettings.deleteMany({ where: { userId: DEMO_USER_ID } });
  await prisma.pushSubscription.deleteMany({ where: { userId: DEMO_USER_ID } });
  await prisma.utilityBill.deleteMany({ where: { userId: DEMO_USER_ID } });
  await prisma.tag.deleteMany({ where: { userId: DEMO_USER_ID } });

  // Re-seed tags
  const demoUserTags = SAMPLE_USER_TAGS.filter((t) => t.userId === DEMO_USER_ID);
  for (const tag of demoUserTags) {
    await prisma.tag.create({ data: tag });
  }

  // Re-seed bills
  const demoBills = SAMPLE_UTILITY_BILLS.filter((b) => b.userId === DEMO_USER_ID);
  for (const bill of demoBills) {
    await prisma.utilityBill.create({ data: bill });
  }

  // Re-seed bulk bills in batches
  const batchSize = 50;
  for (let i = 0; i < BULK_SAMPLE_BILLS.length; i += batchSize) {
    const batch = BULK_SAMPLE_BILLS.slice(i, i + batchSize);
    await prisma.utilityBill.createMany({ data: batch });
  }

  // Re-seed notification settings
  const demoNotifSettings = SAMPLE_NOTIFICATION_SETTINGS.filter(
    (s) => s.userId === DEMO_USER_ID,
  );
  for (const settings of demoNotifSettings) {
    await prisma.notificationSettings.create({ data: settings });
  }

  // Connect bills to tags
  const demoBillIds = new Set(demoBills.map((b) => b.id));
  const demoTagConnections = SAMPLE_BILL_TAG_CONNECTIONS.filter((c) =>
    demoBillIds.has(c.billId),
  );
  for (const connection of demoTagConnections) {
    const tag = await prisma.tag.findFirst({ where: { name: connection.tagName } });
    if (tag) {
      await prisma.utilityBill.update({
        where: { id: connection.billId },
        data: { tags: { connect: { id: tag.id } } },
      });
    }
  }

  // Connect bulk bills to tags
  for (const connection of BULK_BILL_TAG_CONNECTIONS) {
    const tag = await prisma.tag.findFirst({ where: { name: connection.tagName } });
    if (tag) {
      try {
        await prisma.utilityBill.update({
          where: { id: connection.billId },
          data: { tags: { connect: { id: tag.id } } },
        });
      } catch {
        // Bill may not exist, skip
      }
    }
  }

  console.log("Demo user reset successfully.");
}

resetDemoUser()
  .catch((error) => {
    console.error("Demo reset failed:", error);
    process.exit(1);
  })
  .finally(() => void prisma.$disconnect());
