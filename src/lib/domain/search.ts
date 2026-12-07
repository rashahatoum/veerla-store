// Arabic-aware product search rules (BACKEND_REQUIREMENTS §6). Pure functions:
// the mock catalog uses them now; Laravel owns the real implementation later.
// The client uses normalizeSearchText only to decide when to send a request.

/** Longest query accepted (characters, before normalization). */
export const SEARCH_MAX_LENGTH = 80;
/** Queries shorter than this (after normalization) are not sent. */
export const SEARCH_MIN_LENGTH = 2;
/** Words beyond this are ignored. */
const MAX_TOKENS = 6;

/**
 * Folds the spellings shoppers mix up so "بيجامة" = "بيجامه", "أسود" = "اسود":
 * - أ إ آ ٱ → ا, ة → ه, ى → ي, ؤ → و, ئ → ي
 * - removes tashkeel and tatweel, Arabic-Indic digits → Latin
 * - lowercase Latin, punctuation → space, single spaces.
 */
export function normalizeSearchText(input: string): string {
  return input
    .slice(0, SEARCH_MAX_LENGTH * 4)
    .toLowerCase()
    .replace(/[ً-ٰٟـ]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/** Query → unique normalized words (1-letter words dropped). */
export function tokenize(query: string): string[] {
  const words = normalizeSearchText(query.slice(0, SEARCH_MAX_LENGTH)).split(" ");
  return [...new Set(words.filter((word) => word.length > 1))].slice(0, MAX_TOKENS);
}

/** True when the query is long enough to search. */
export function isSearchable(query: string): boolean {
  return normalizeSearchText(query.slice(0, SEARCH_MAX_LENGTH)).length >= SEARCH_MIN_LENGTH;
}

/** Groups of interchangeable words/phrases (owner-managed `search_synonyms`). */
export type SynonymGroup = string[];

/**
 * A word and everything that may stand in for it: itself, the word without the
 * Arabic article "ال", and every member of a synonym group containing either.
 */
export function expandToken(token: string, groups: SynonymGroup[]): string[] {
  const forms = new Set([token]);
  if (token.startsWith("ال") && token.length > 4) forms.add(token.slice(2));
  for (const group of groups) {
    const normalized = group.map(normalizeSearchText);
    if (normalized.some((term) => forms.has(term))) normalized.forEach((term) => forms.add(term));
  }
  return [...forms];
}

/** One searchable text of a product, with its weight in the ranking. */
export type SearchField = {
  text: string;
  weight: number;
  /** Set on color names: a match makes the card open on this color. */
  color?: string;
};

export type SearchMatch = {
  score: number;
  /** First color named in the query, if any. */
  color: string | null;
};

/** Exact word 3 > word prefix 2 > anywhere inside 1, times the field weight. */
function fieldScore(text: string, form: string): number {
  const at = text.indexOf(form);
  if (at === -1) return 0;
  const startsWord = at === 0 || text[at - 1] === " ";
  if (!startsWord) return 1;
  const end = at + form.length;
  return end === text.length || text[end] === " " ? 3 : 2;
}

/**
 * Every query word must match some field (AND), so "بيجامة كحلي قطن" finds
 * navy cotton pajamas only. Returns null when any word matches nothing.
 */
export function matchProduct(tokens: string[], fields: SearchField[], groups: SynonymGroup[]): SearchMatch | null {
  if (tokens.length === 0) return null;
  const prepared = fields.map((field) => ({ ...field, text: normalizeSearchText(field.text) }));
  let score = 0;
  let color: string | null = null;

  for (const token of tokens) {
    const forms = expandToken(token, groups);
    let best = 0;
    for (const field of prepared) {
      for (const form of forms) {
        const value = fieldScore(field.text, form) * field.weight;
        if (value > 0 && field.color && color === null) color = field.color;
        best = Math.max(best, value);
      }
    }
    if (best === 0) return null;
    score += best;
  }
  return { score, color };
}
