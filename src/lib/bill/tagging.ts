import { type TaggableBillData, type PaymentType } from "@/types/nbs-qr";

interface TaggingRule {
  keywords?: string[];
  specificChecks?: (name: string) => boolean;

  amountRange?: { min?: number; max?: number };

  paymentTypes?: PaymentType[];

  tagNames: string[];
}

const TAGGING_RULES: TaggingRule[] = [
  // Electricity companies
  {
    keywords: ["EPS", "ELEKTROPRIVREDA"],
    specificChecks: (name) =>
      !(name.includes("ELEKTRODISTRIBUCIJA") || name.includes("EDS")),
    tagNames: ["struja"],
  },
  {
    keywords: ["ELEKTRODISTRIBUCIJA", "EDS"],
    tagNames: ["struja"],
  },

  // Gas companies
  {
    keywords: ["SRBIJAGAS", "DISTRIBUCIJAGAS", "GAS"],
    tagNames: ["gas"],
  },

  // Water companies
  {
    keywords: ["VODOVOD"],
    tagNames: ["voda"],
  },

  // Telecom companies
  {
    keywords: ["TELEKOM", "MTS"],
    tagNames: ["telekomunikacije"],
  },
  {
    keywords: ["SBB"],
    tagNames: ["telekomunikacije"],
  },
  {
    keywords: ["YETTEL", "TELENOR"],
    tagNames: ["telekomunikacije"],
  },
  {
    keywords: ["A1", "VIP"],
    tagNames: ["telekomunikacije"],
  },

  // Heating
  {
    keywords: ["TOPLANA", "BEOGRADSKE ELEKTRANE"],
    tagNames: ["grejanje"],
  },

  // Waste management
  {
    keywords: ["ČISTOĆA", "BEO ČISTA", "PWW"],
    tagNames: ["otpad"],
  },

  // Unified billing
  {
    keywords: ["INFOSTAN"],
    tagNames: ["objedinjeni-račun"],
  },

  // Education
  {
    keywords: ["ŠKOLA", "SKOLA", "FAKULTET", "UNIVERZITET", "OBRAZOVANJE"],
    tagNames: ["obrazovanje"],
  },

  // Municipal services
  {
    keywords: ["KOMUNALNO", "JKP", "KOMUNALAC"],
    specificChecks: (name) =>
      !(name.includes("JKP") && name.includes("VODOVOD")),
    tagNames: ["komunalne-usluge"],
  },

  // Payment type rules
  {
    paymentTypes: ["PR"],
    tagNames: ["račun"],
  },
  {
    paymentTypes: ["PT"],
    tagNames: ["pos-terminal"],
  },
  {
    paymentTypes: ["PK"],
    tagNames: ["kupac-qr"],
  },
  {
    paymentTypes: ["EK"],
    tagNames: ["elektronska-trgovina"],
  },

  // Amount range rules
  {
    amountRange: { max: 1000 },
    tagNames: ["mali-iznos"],
  },
  {
    amountRange: { min: 1000, max: 5000 },
    tagNames: ["srednji-iznos"],
  },
  {
    amountRange: { min: 5000 },
    tagNames: ["veliki-iznos"],
  },
];

export function generateUtilityBillTags(
  billData: TaggableBillData,
  availableTags: Array<{ id: string; name: string; isSystem: boolean }>,
  getCategoryOnly = false,
): Array<{ id: string; name: string; isSystem: boolean }> {
  const matchedTagNames = new Set<string>();
  const recipientName = billData.recipientName.toUpperCase();

  for (const rule of TAGGING_RULES) {
    let ruleMatches = false;

    if (rule.keywords) {
      const hasKeyword = rule.keywords.some((keyword) =>
        recipientName.includes(keyword),
      );
      if (hasKeyword) {
        if (rule.specificChecks && !rule.specificChecks(recipientName)) {
          continue;
        }
        ruleMatches = true;
      }
    }

    if (!getCategoryOnly) {
      if (rule.paymentTypes?.includes(billData.paymentType)) {
        ruleMatches = true;
      }

      if (rule.amountRange) {
        const { min = 0, max = Infinity } = rule.amountRange;
        if (billData.amount >= min && billData.amount < max) {
          ruleMatches = true;
        }
      }
    }

    if (ruleMatches) {
      rule.tagNames.forEach((tagName) => matchedTagNames.add(tagName));
    }
  }

  if (getCategoryOnly && matchedTagNames.size === 0) {
    matchedTagNames.add("ostalo");
  }

  const matchedTags = Array.from(matchedTagNames)
    .map((tagName) => availableTags.find((tag) => tag.name === tagName))
    .filter((tag): tag is { id: string; name: string; isSystem: boolean } =>
      Boolean(tag),
    );

  return matchedTags;
}
