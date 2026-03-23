import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import {
  SAMPLE_USERS,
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

const SYSTEM_TAGS = [
  // Utility categories
  { name: "struja", isSystem: true },
  { name: "gas", isSystem: true },
  { name: "voda", isSystem: true },
  { name: "telekomunikacije", isSystem: true },
  { name: "grejanje", isSystem: true },
  { name: "otpad", isSystem: true },
  { name: "komunalne-usluge", isSystem: true },
  { name: "objedinjeni-račun", isSystem: true },
  { name: "obrazovanje", isSystem: true },
  { name: "ostalo", isSystem: true },
  
  // Payment types
  { name: "račun", isSystem: true },
  { name: "pos-terminal", isSystem: true },
  { name: "kupac-qr", isSystem: true },
  { name: "elektronska-trgovina", isSystem: true },
  
  // Amount ranges
  { name: "mali-iznos", isSystem: true },
  { name: "srednji-iznos", isSystem: true },
  { name: "veliki-iznos", isSystem: true },
];

async function main() {
  console.log("Starting database seed...");

  const existingSystemTags = await prisma.tag.findMany({
    where: { isSystem: true },
  });

  if (existingSystemTags.length > 0) {
    console.log(`System tags already exist (${existingSystemTags.length} found). Skipping tag seed.`);
  } else {
    console.log("Seeding system tags...");
    const createdTags = await prisma.tag.createMany({
      data: SYSTEM_TAGS,
      skipDuplicates: true,
    });
    console.log(`Successfully created ${createdTags.count} system tags.`);
  }

  if (process.env.SEED_SAMPLE_DATA === "true") {
    console.log("SEED_SAMPLE_DATA is true, seeding sample data...");
    await seedSampleData();
  } else if (process.env.ENABLE_DEMO_ACCOUNT === "true") {
    console.log("ENABLE_DEMO_ACCOUNT is true, seeding demo user...");
    await seedDemoUser();
  } else {
    console.log("SEED_SAMPLE_DATA and ENABLE_DEMO_ACCOUNT are not true, skipping sample data.");
  }
}

async function seedDemoUser() {
  try {
    const existingDemoUser = await prisma.user.findUnique({
      where: { id: DEMO_USER_ID },
    });

    if (existingDemoUser) {
      console.log("Demo user already exists. Skipping demo user seed.");
      return;
    }

    const demoUser = SAMPLE_USERS.find((u) => u.id === DEMO_USER_ID);
    if (!demoUser) {
      console.log("Demo user not found in sample data.");
      return;
    }

    console.log("Creating demo user...");
    await prisma.user.create({ data: demoUser });

    console.log("Creating demo user tags...");
    const demoUserTags = SAMPLE_USER_TAGS.filter((t) => t.userId === DEMO_USER_ID);
    for (const tag of demoUserTags) {
      await prisma.tag.create({ data: tag });
    }

    console.log("Creating demo user utility bills...");
    const demoBills = SAMPLE_UTILITY_BILLS.filter((b) => b.userId === DEMO_USER_ID);
    for (const bill of demoBills) {
      await prisma.utilityBill.create({ data: bill });
    }

    console.log("Creating demo user bulk bills...");
    const batchSize = 50;
    for (let i = 0; i < BULK_SAMPLE_BILLS.length; i += batchSize) {
      const batch = BULK_SAMPLE_BILLS.slice(i, i + batchSize);
      await prisma.utilityBill.createMany({ data: batch });
      console.log(`Created bulk bills batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(BULK_SAMPLE_BILLS.length / batchSize)}`);
    }

    console.log("Creating demo user notification settings...");
    const demoNotifSettings = SAMPLE_NOTIFICATION_SETTINGS.filter((s) => s.userId === DEMO_USER_ID);
    for (const settings of demoNotifSettings) {
      await prisma.notificationSettings.create({ data: settings });
    }

    console.log("Connecting demo bills to tags...");
    const demoBillIds = new Set(demoBills.map((b) => b.id));
    const demoTagConnections = SAMPLE_BILL_TAG_CONNECTIONS.filter((c) => demoBillIds.has(c.billId));
    for (const connection of demoTagConnections) {
      const tag = await prisma.tag.findFirst({ where: { name: connection.tagName } });
      if (tag) {
        await prisma.utilityBill.update({
          where: { id: connection.billId },
          data: { tags: { connect: { id: tag.id } } },
        });
      }
    }

    console.log("Connecting demo bulk bills to tags...");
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

    console.log("Demo user seeded successfully!");
  } catch (error) {
    console.error("Error seeding demo user:", error);
    throw error;
  }
}

async function seedSampleData() {
  try {
    const existingSampleUser = await prisma.user.findFirst({
      where: { id: { in: SAMPLE_USERS.map(u => u.id) } },
    });

    if (existingSampleUser) {
      console.log("Sample data already exists. Skipping sample data seed.");
      return;
    }

    console.log("Creating sample users...");
    for (const user of SAMPLE_USERS) {
      await prisma.user.create({ data: user });
    }

    console.log("Creating sample user tags...");
    for (const tag of SAMPLE_USER_TAGS) {
      await prisma.tag.create({ data: tag });
    }

    console.log("Creating sample utility bills...");
    for (const bill of SAMPLE_UTILITY_BILLS) {
      await prisma.utilityBill.create({ data: bill });
    }

    console.log("Creating bulk utility bills...");
    const batchSize = 50;
    for (let i = 0; i < BULK_SAMPLE_BILLS.length; i += batchSize) {
      const batch = BULK_SAMPLE_BILLS.slice(i, i + batchSize);
      await prisma.utilityBill.createMany({ data: batch });
      console.log(`Created bulk bills batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(BULK_SAMPLE_BILLS.length / batchSize)}`);
    }

    console.log("Creating sample notification settings...");
    for (const settings of SAMPLE_NOTIFICATION_SETTINGS) {
      await prisma.notificationSettings.create({ data: settings });
    }

    console.log("Connecting bills to tags...");
    for (const connection of SAMPLE_BILL_TAG_CONNECTIONS) {
      const tag = await prisma.tag.findFirst({
        where: { name: connection.tagName },
      });

      if (tag) {
        await prisma.utilityBill.update({
          where: { id: connection.billId },
          data: {
            tags: {
              connect: { id: tag.id },
            },
          },
        });
      }
    }

    console.log("Connecting bulk bills to tags...");
    const tagBatchSize = 100;
    for (let i = 0; i < BULK_BILL_TAG_CONNECTIONS.length; i += tagBatchSize) {
      const connectionBatch = BULK_BILL_TAG_CONNECTIONS.slice(i, i + tagBatchSize);

      for (const connection of connectionBatch) {
        const tag = await prisma.tag.findFirst({
          where: { name: connection.tagName },
        });

        if (tag) {
          try {
            await prisma.utilityBill.update({
              where: { id: connection.billId },
              data: {
                tags: {
                  connect: { id: tag.id },
                },
              },
            });
          } catch {
            console.log(`Skipped connection for bill ${connection.billId} with tag ${connection.tagName}`);
          }
        }
      }

      console.log(`Processed tag connections batch ${Math.floor(i / tagBatchSize) + 1}/${Math.ceil(BULK_BILL_TAG_CONNECTIONS.length / tagBatchSize)}`);
    }

    console.log("Sample data seeded successfully!");
  } catch (error) {
    console.error("Error seeding sample data:", error);
    throw error;
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
    await pool.end();
  })
  .catch(async (e) => {
    console.error("Seed failed:", e);
    await prisma.$disconnect();
    await pool.end();
    process.exit(1);
  });