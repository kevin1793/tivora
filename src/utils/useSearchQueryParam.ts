import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";

// Pre-fills a page's search box from a `?search=` URL param — used when
// navigating here from a Logs entry to look up the record it refers to.
export function useSearchQueryParam(setSearch: (value: string) => void) {
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const value = searchParams.get("search");
    if (value) setSearch(value);
    // Only meant to seed the search box once, on the navigation that brought
    // us here — not to keep re-syncing while the user edits it afterward.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
