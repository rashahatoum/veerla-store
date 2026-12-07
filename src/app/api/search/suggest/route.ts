import { NextResponse, type NextRequest } from "next/server";
import { isSearchable, normalizeSearchText, SEARCH_MAX_LENGTH } from "@/lib/domain/search";
import { suggestProducts } from "@/lib/repositories/catalog";
import type { SearchSuggestions } from "@/types/catalog";

/**
 * GET /api/search/suggest?q= — search panel suggestions.
 * A GET Route Handler (not a Server Action) so the browser can abort stale
 * requests and cache identical ones; it only forwards to the catalog
 * repository (Laravel `GET /search/suggest` later).
 */
export async function GET(request: NextRequest) {
  const raw = (request.nextUrl.searchParams.get("q") ?? "").slice(0, SEARCH_MAX_LENGTH);
  const query = normalizeSearchText(raw);

  const body: SearchSuggestions = isSearchable(raw)
    ? await suggestProducts(query)
    : { query, products: [], total: 0 };

  return NextResponse.json(body, {
    headers: { "Cache-Control": "public, max-age=60, stale-while-revalidate=300" },
  });
}
