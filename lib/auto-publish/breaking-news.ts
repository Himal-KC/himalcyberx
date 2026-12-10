/**
 * Breaking news the editor wants published straight away, outside the daily
 * three. Each entry is queued once on the next auto-publisher run, goes through
 * the full pipeline (research, write, fact-check, voice edit, cover) and is
 * published automatically. Add a story by appending "Headline — via URL".
 */
export const BREAKING_NEWS_TOPICS: readonly string[] = [];

/** Breaking-news topics that were already published (kept so stray copies can be cancelled). */
export const RETIRED_BREAKING_TOPICS: readonly string[] = [
  "Woolworths shuts down online shopping after second cyber attack, 14 million customer records exposed — via https://www.helpnetsecurity.com/2026/12/09/woolworths-data-breach-online-shopping/",
];

export function isBreakingNewsTopic(topic: string): boolean {
  return BREAKING_NEWS_TOPICS.includes(topic);
}
