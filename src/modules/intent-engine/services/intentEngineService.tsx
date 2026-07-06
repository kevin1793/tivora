import {
  lastNDays,
  thisWeek,
  lastWeek,
  thisMonth,
  lastMonth,
  thisYear,
  lastYear,
  startOfDay,
  endOfDay,
  type DateRange,
} from "../../../utils/dateUtils";
import { MODULES } from "../registry/modules";
import type { ModuleDefinition } from "../registry/types";

/* ================= TYPES ================= */

export type { DateRange };

export type IntentResult = {
  moduleId?: string;

  search?: string;
  status?: string;
  excludeStatus?: string;
  dateRange?: DateRange;
};

/* ================= NORMALIZATION ================= */

function normalize(input: string) {
  return input
    .toLowerCase()
    .replace(/[^\w\s]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/* ================= DATE PARSER ================= */
/* Module-agnostic: every module's dateField is checked against this. */

function parseDateRange(text: string): DateRange | undefined {
  const now = new Date();

  const nDaysMatch = text.match(/last (\d+) days?/);
  if (nDaysMatch) {
    return lastNDays(Number(nDaysMatch[1]));
  }

  if (text.includes("today")) {
    return { start: startOfDay(now), end: endOfDay(now) };
  }

  if (text.includes("yesterday")) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    return { start: startOfDay(yesterday), end: endOfDay(yesterday) };
  }

  // Order matters: check the more specific "this/last X" phrases
  // before any bare keyword checks that might be added later.
  if (text.includes("this week")) return thisWeek();
  if (text.includes("last week")) return lastWeek();
  if (text.includes("this month")) return thisMonth();
  if (text.includes("last month")) return lastMonth();
  if (text.includes("this year")) return thisYear();
  if (text.includes("last year")) return lastYear();

  return undefined;
}

/* ================= STATUS PARSER ================= */
/* Driven by the matched module's statusWords map, e.g. for invoices:
   { unpaid: "pending", overdue: "overdue", paid: "paid", draft: "draft" }. */

function parseStatus(
  text: string,
  module: ModuleDefinition
): { status?: string; excludeStatus?: string } {
  if (!module.statusWords) return {};

  // Longest phrase first so "partially paid" wins over the bare "paid".
  const phrases = Object.keys(module.statusWords).sort(
    (a, b) => b.length - a.length
  );

  for (const phrase of phrases) {
    if (text.includes(`not ${phrase}`)) {
      return { excludeStatus: module.statusWords[phrase] };
    }
  }

  for (const phrase of phrases) {
    if (text.includes(phrase)) {
      return { status: module.statusWords[phrase] };
    }
  }

  return {};
}

/* ================= SEARCH PARSER ================= */

const GENERIC_STOP_WORDS = [
  // command words
  "show", "me", "all", "find", "get", "list", "display", "please",
  // connectors
  "from", "for", "of", "the", "not",
  // date words (handled by parseDateRange)
  "this", "last", "today", "yesterday",
  "week", "weeks", "month", "months", "year", "years", "day", "days",
];

function extractSearch(text: string, module: ModuleDefinition) {
  const statusWords = module.statusWords
    ? Object.keys(module.statusWords).flatMap((phrase) => phrase.split(" "))
    : [];

  const stopWords = [
    ...GENERIC_STOP_WORDS,
    ...module.keywords,
    ...statusWords,
  ];

  return text
    .split(" ")
    .filter((w) => w && !stopWords.includes(w) && !/^\d+$/.test(w))
    .join(" ")
    .trim();
}

/* ================= INTENT ENGINE ================= */
/* Adding a module: register it in registry/modules.ts — this stays generic. */

export function parseIntent(input: string): IntentResult {
  const text = normalize(input);

  const module = MODULES.find((m) =>
    m.keywords.some((keyword) => text.includes(keyword))
  );

  if (!module) return {};

  const { status, excludeStatus } = parseStatus(text, module);

  return {
    moduleId: module.id,
    status,
    excludeStatus,
    dateRange: parseDateRange(text),
    search: extractSearch(text, module),
  };
}
