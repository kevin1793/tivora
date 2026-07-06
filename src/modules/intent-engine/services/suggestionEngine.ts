import { MODULES } from "../registry/modules";

/* ================= SUGGESTION BANK ================= */
/* Built from the module registry, so adding a module here for free. */

const RANGES = [
  "today",
  "yesterday",
  "this week",
  "last week",
  "this month",
  "last month",
  "this year",
  "last year",
];

const TEMPLATES: string[] = [];

for (const module of MODULES) {
  TEMPLATES.push(`show all ${module.noun}`);

  const statusPhrases = module.statusWords
    ? Object.keys(module.statusWords)
    : [];

  for (const phrase of statusPhrases) {
    TEMPLATES.push(`show ${phrase} ${module.noun}`);
    TEMPLATES.push(`show all not ${phrase} ${module.noun}`);
  }

  if (module.dateField) {
    for (const range of RANGES) {
      TEMPLATES.push(`show ${module.noun} from ${range}`);

      for (const phrase of statusPhrases) {
        TEMPLATES.push(`show ${phrase} ${module.noun} from ${range}`);
      }
    }
  }
}

/* ================= SUGGESTION ENGINE ================= */

export function getSuggestions(input: string, limit = 6): string[] {
  const query = input.trim().toLowerCase();

  if (!query) {
    return TEMPLATES.slice(0, limit);
  }

  const words = query.split(/\s+/).filter(Boolean);

  return TEMPLATES.map((template) => {
    const lower = template.toLowerCase();
    let score = 0;

    if (lower === query) score -= 1000; // don't suggest an exact match
    if (lower.startsWith(query)) score += 100;
    else if (lower.includes(query)) score += 50;

    for (const word of words) {
      if (lower.includes(word)) score += 1;
    }

    return { template, score };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.template);
}
