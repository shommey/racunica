import { BillStatus } from "@prisma/client";

const BULK_USER_ID = "clw1234567890abcdef123456";

const UTILITY_COMPANIES = [
  { account: "160500000001234567", name: "EPS DISTRIBUCIJA DOO", category: "struja" },
  { account: "908500000009876543", name: "SRBIJA GAS DOO NOVI SAD", category: "gas" },
  { account: "200000000012345678", name: "BVK BEOGRAD", category: "voda" },
  { account: "275000000011111111", name: "TELEKOM SRBIJA AD", category: "telekomunikacije" },
  { account: "340000000022222222", name: "SBB DOO", category: "telekomunikacije" },
  { account: "285000000033333333", name: "TELENOR DOO", category: "telekomunikacije" },
  { account: "265000000044444444", name: "VIP MOBILE DOO", category: "telekomunikacije" },
  { account: "170000000055555555", name: "TOPLANA NOVI SAD", category: "grejanje" },
  { account: "180000000066666666", name: "GRADSKA CISTOCA", category: "otpad" },
  { account: "190000000077777777", name: "JKP INFORMATIKA", category: "komunalne-usluge" },
];

const generateAmount = (category: string): number => {
  const ranges: Record<string, [number, number]> = {
    struja: [2000, 8000],
    gas: [1500, 6000],
    voda: [800, 2500],
    telekomunikacije: [1200, 4000],
    grejanje: [3000, 12000],
    otpad: [400, 1200],
    "komunalne-usluge": [500, 2000],
  };

  const [min, max] = ranges[category] ?? [1000, 5000];
  const amount = Math.floor(Math.random() * (max - min + 1)) + min;
  const cents = Math.floor(Math.random() * 100);
  return parseFloat(`${amount}.${cents.toString().padStart(2, '0')}`);
};

const generateReferenceNumber = (): string => {
  return Math.random().toString().slice(2, 17); // 15 digits
};

const generatePurpose = (companyName: string, date: Date): string => {
  const month = date.toLocaleDateString('sr-RS', { month: 'long', year: 'numeric' });
  const purposes = [
    `${companyName} - ${month}`,
    `Mesečni račun - ${month}`,
    `Usluge za ${month}`,
    `Potrošnja - ${month}`,
  ];
  const randomIndex = Math.floor(Math.random() * purposes.length);
  return purposes[randomIndex] ?? `${companyName} - ${month}`;
};

const generateStatus = (date: Date): BillStatus => {
  const daysSinceCreated = Math.floor((Date.now() - date.getTime()) / (1000 * 60 * 60 * 24));

  if (daysSinceCreated > 60) return BillStatus.ARCHIVED;
  if (daysSinceCreated > 30) return Math.random() > 0.3 ? BillStatus.PAID : BillStatus.ARCHIVED;
  if (daysSinceCreated > 7) return Math.random() > 0.5 ? BillStatus.PAID : BillStatus.PENDING;
  return BillStatus.PENDING;
};

const generateCuid = (index: number): string => {
  const base = "clwbulk";
  const suffix = index.toString().padStart(16, '0');
  return base + suffix.slice(0, 17);
};

const generateDateRange = (count: number): Date[] => {
  const now = new Date();
  const twelveMonthsAgo = new Date();
  twelveMonthsAgo.setMonth(now.getMonth() - 12);

  const dates: Date[] = [];
  const timeSpan = now.getTime() - twelveMonthsAgo.getTime();

  for (let i = 0; i < count; i++) {
    const randomTime = Math.random() * timeSpan;
    const date = new Date(twelveMonthsAgo.getTime() + randomTime);
    dates.push(date);
  }

  // Sort dates chronologically (oldest first)
  return dates.sort((a, b) => a.getTime() - b.getTime());
};

export const generateBulkSampleBills = (count = 120) => {
  const bills = [];
  const dates = generateDateRange(count);

  for (let i = 0; i < count; i++) {
    const company = UTILITY_COMPANIES[Math.floor(Math.random() * UTILITY_COMPANIES.length)];
    if (!company) continue;

    const createdAt = dates[i];
    if (!createdAt) continue;

    const amount = generateAmount(company.category);
    const referenceNumber = generateReferenceNumber();
    const status = generateStatus(createdAt);
    const isManualEntry = Math.random() > 0.8; // 20% manual entries
    const purpose = generatePurpose(company.name, createdAt);

    // Generate due date (usually 30 days after creation)
    const dueDate = new Date(createdAt.getTime());
    dueDate.setDate(dueDate.getDate() + 30);

    const bill = {
      id: generateCuid(i),
      userId: BULK_USER_ID,
      paymentType: "PR",
      version: "01",
      charset: "1",
      recipientAccount: company.account,
      recipientName: company.name,
      amount,
      currency: "RSD",
      payerInfo: "Marko Petrović, Bulevar oslobođenja 123",
      paymentCode: "289",
      purpose,
      referenceNumber,
      referenceModel: "97",
      rawQrData: isManualEntry ? null : `K:PR|V:01|C:1|R:${company.account}|N:${company.name}|I:${amount.toString().replace('.', '')}RSD|P:Marko Petrović, Bulevar oslobođenja 123|SF:289|S:${purpose}|RO:97${referenceNumber}`,
      isManualEntry,
      createdAt,
      scannedAt: isManualEntry ? null : createdAt,
      dueDate,
      status,
      notes: generateNotes(status, isManualEntry),
    };

    bills.push(bill);
  }

  return bills;
};

const generateNotes = (status: BillStatus, isManualEntry: boolean): string | null => {
  const notes = [];

  if (isManualEntry) notes.push("Uneto ručno");

  switch (status) {
    case BillStatus.PAID:
      notes.push("Plaćeno");
      break;
    case BillStatus.ARCHIVED:
      notes.push("Arhivirano");
      break;
    case BillStatus.PENDING:
      if (Math.random() > 0.7) notes.push("Za plaćanje");
      break;
  }

  return notes.length > 0 ? notes.join(" - ") : null;
};

export const generateBulkBillTagConnections = () => {
  const connections = [];
  const bulkBills = generateBulkSampleBills();

  for (const bill of bulkBills) {
    const company = UTILITY_COMPANIES.find(c => c.account === bill.recipientAccount);
    if (!company) continue;

    // Add system category tag
    connections.push({ billId: bill.id, tagName: company.category });

    // Add payment type tag
    connections.push({ billId: bill.id, tagName: "račun" });

    // Add amount range tag
    const amount = parseFloat(bill.amount.toString());
    if (amount < 2000) {
      connections.push({ billId: bill.id, tagName: "mali-iznos" });
    } else if (amount < 5000) {
      connections.push({ billId: bill.id, tagName: "srednji-iznos" });
    } else {
      connections.push({ billId: bill.id, tagName: "veliki-iznos" });
    }

    // Add user tags occasionally
    if (Math.random() > 0.8) {
      connections.push({ billId: bill.id, tagName: "mesečno" });
    }
    if (Math.random() > 0.95) {
      connections.push({ billId: bill.id, tagName: "hitno" });
    }
  }

  return connections;
};

export const BULK_SAMPLE_BILLS = generateBulkSampleBills();
export const BULK_BILL_TAG_CONNECTIONS = generateBulkBillTagConnections();