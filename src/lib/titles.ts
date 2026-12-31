/**
 * Experiment titles carry a trailing ID for search results and feeds: "(experiment EM)", "(HR-2)",
 * "(pilot EGM)" or "(ELC, round 1)". On the page the ID is already shown as a label, so visible
 * headings drop it. A pilot or round is not shown elsewhere, so that word stays.
 */
const TRAILING_ID = /\s*\((?:(?:experiment|exp\.?)\s+[A-Za-z0-9-]+|(?:(pilot)\s+)?[A-Z][A-Z0-9]+(?:-\d+)?(?:,\s*(round \d+))?)\)\s*$/;

export function displayTitle(title: string): string {
  return title.replace(TRAILING_ID, (_match, pilot?: string, round?: string) => {
    const kept = [pilot, round].filter(Boolean).join(', ');
    return kept ? ` (${kept})` : '';
  }).trim();
}
