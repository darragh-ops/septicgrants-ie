export const SITUATIONS = [
  {
    id: "epa_notice",
    label: "I received an EPA / local authority advisory notice",
    detail: "The system failed a council inspection and I have, or expect, an advisory notice.",
  },
  {
    id: "priority_area",
    label: "I am in a Priority Area for Action or a High Status catchment",
    detail: "The house may be in a PAA, another Area for Action, or a Blue Dot high-status catchment.",
  },
  {
    id: "unsure",
    label: "Not sure yet, check my Eircode or area",
    detail: "I want someone to help me understand whether a grant stream might apply.",
  },
  {
    id: "no_grant",
    label: "I am replacing or upgrading without a grant",
    detail: "I need the work done privately and want a realistic cost picture.",
  },
] as const;

export const SYSTEM_NEEDS = [
  {
    id: "replacement",
    label: "Full septic tank replacement",
    low: 7000,
    high: 15000,
  },
  {
    id: "biotreatment",
    label: "Bio-treatment unit upgrade",
    low: 8000,
    high: 15000,
  },
  {
    id: "percolation",
    label: "Percolation area remediation",
    low: 4000,
    high: 9000,
  },
  {
    id: "unsure",
    label: "Not sure, I need a site assessment",
    low: 8000,
    high: 15000,
  },
] as const;

export const TIMELINES = [
  { id: "urgent", label: "Urgent" },
  { id: "1_3_months", label: "1 to 3 months" },
  { id: "3_6_months", label: "3 to 6 months" },
  { id: "researching", label: "Just researching" },
] as const;

export type SituationId = (typeof SITUATIONS)[number]["id"];
export type SystemNeedId = (typeof SYSTEM_NEEDS)[number]["id"];
export type TimelineId = (typeof TIMELINES)[number]["id"];
export type Priority = "high" | "medium" | "standard";
export type GrantPath = "possible" | "check" | "unlikely";

export const GRANT_RATE = 0.85;
export const GRANT_CAP = 12000;

export function isSituation(value: string): value is SituationId {
  return SITUATIONS.some((item) => item.id === value);
}

export function isSystemNeed(value: string): value is SystemNeedId {
  return SYSTEM_NEEDS.some((item) => item.id === value);
}

export function isTimeline(value: string): value is TimelineId {
  return TIMELINES.some((item) => item.id === value);
}

export function grantOnCost(cost: number): number {
  return Math.min(Math.round(cost * GRANT_RATE), GRANT_CAP);
}

export function priorityFor(situation: SituationId, timeline: TimelineId): Priority {
  if (situation === "epa_notice" || timeline === "urgent") return "high";
  if (situation === "priority_area" && (timeline === "1_3_months" || timeline === "3_6_months")) {
    return "medium";
  }
  if (situation === "unsure" && timeline !== "researching") return "medium";
  return "standard";
}

export function grantPathFor(situation: SituationId): GrantPath {
  if (situation === "epa_notice" || situation === "priority_area") return "possible";
  if (situation === "unsure") return "check";
  return "unlikely";
}

export type Estimate = {
  systemLabel: string;
  costLow: number;
  costHigh: number;
  grantPath: GrantPath;
  grantLow: number;
  grantHigh: number;
  balanceLow: number;
  balanceHigh: number;
  privateBalanceLow: number;
  privateBalanceHigh: number;
};

export function estimateFor(situation: SituationId, systemNeed: SystemNeedId): Estimate {
  const system = SYSTEM_NEEDS.find((item) => item.id === systemNeed) ?? SYSTEM_NEEDS[3];
  const grantPath = grantPathFor(situation);
  const grantLow = grantPath === "unlikely" ? 0 : grantOnCost(system.low);
  const grantHigh = grantPath === "unlikely" ? 0 : grantOnCost(system.high);
  return {
    systemLabel: system.label,
    costLow: system.low,
    costHigh: system.high,
    grantPath,
    grantLow,
    grantHigh,
    balanceLow: system.low - grantLow,
    balanceHigh: system.high - grantHigh,
    privateBalanceLow: system.low,
    privateBalanceHigh: system.high,
  };
}

export function formatEuro(amount: number): string {
  return new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function situationLabel(id: string): string {
  return SITUATIONS.find((item) => item.id === id)?.label ?? id;
}

export function systemNeedLabel(id: string): string {
  return SYSTEM_NEEDS.find((item) => item.id === id)?.label ?? id;
}

export function timelineLabel(id: string): string {
  return TIMELINES.find((item) => item.id === id)?.label ?? id;
}
