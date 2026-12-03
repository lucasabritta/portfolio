/**
 * Agent text endpoints are Markdown served as `text/plain` so browsers display them inline.
 * `noindex` keeps them out of search results (the HTML pages are canonical) while agents can
 * still fetch them.
 */
const TEXT_HEADERS = {
  "Content-Type": "text/plain; charset=utf-8",
  "X-Robots-Tag": "noindex",
  "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
} as const;

export function createAgentTextResponse(body: string): Response {
  return new Response(`${body.trimEnd()}\n`, { headers: TEXT_HEADERS });
}
