/**
 * The ONE place the Coles search URL is constructed. Anything that needs to
 * link a shopper to Coles must go through this helper.
 */
export function buildColesSearchUrl(term: string): string {
  return `https://www.coles.com.au/search/products?q=${encodeURIComponent(term)}`;
}
