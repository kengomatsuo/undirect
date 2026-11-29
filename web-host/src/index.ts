// The website is static assets; only /log/ runs code. Its rows, its feed and its data come live
// from the tap-log Worker (probe/worker.ts), so a new day shows the morning it is probed, with no
// site rebuild. Every other path is served from the assets as before.
interface Env { ASSETS: Fetcher; TAP_LOG: Fetcher }

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/log/feed.xml" || url.pathname === "/log/log.json") return env.TAP_LOG.fetch(new Request(url, request));
    const page = await env.ASSETS.fetch(request);
    if (url.pathname !== "/log/" || !page.ok) return page;
    const rows = await env.TAP_LOG.fetch(new Request(new URL("/log/fragment", url)));
    if (!rows.ok) return page;
    const html = await rows.text();
    return new HTMLRewriter().on("#log-days", { element: (el) => { el.setInnerContent(html, { html: true }); } }).transform(page);
  },
} satisfies ExportedHandler<Env>;
