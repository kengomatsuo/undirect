// The Tap Test's recorder. A stand-in destination page reports that it loaded
// (GET /hit?s=<run>&k=<trap or control>), and the test page asks what loaded
// (GET /s/<run>). Nothing else is kept: no address, no cookie, no IP; a run is
// deleted a day after its first hit.
import { DurableObject } from "cloudflare:workers";

interface Env { RUN: DurableObjectNamespace<Run> }

const RUN_ID = /^[a-z0-9]{8,32}$/;
const KEY = /^(t[1-8]|c[12])$/;
const DAY = 24 * 60 * 60 * 1000;

export class Run extends DurableObject<Env> {
  async hit(key: string): Promise<void> {
    if ((await this.ctx.storage.get(key)) === undefined) await this.ctx.storage.put(key, Date.now());
    if ((await this.ctx.storage.getAlarm()) === null) await this.ctx.storage.setAlarm(Date.now() + DAY);
  }
  async hits(): Promise<Record<string, number>> {
    return Object.fromEntries(await this.ctx.storage.list<number>());
  }
  async alarm(): Promise<void> {
    await this.ctx.storage.deleteAll();
  }
}

const headers = {
  "access-control-allow-origin": "*",
  "cache-control": "no-store",
  "content-type": "application/json",
};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { headers: { ...headers, "access-control-allow-methods": "GET, POST" } });
    if (url.pathname === "/hit") {
      const run = url.searchParams.get("s") ?? "";
      const key = url.searchParams.get("k") ?? "";
      if (!RUN_ID.test(run) || !KEY.test(key)) return new Response('{"ok":false}', { status: 400, headers });
      await env.RUN.get(env.RUN.idFromName(run)).hit(key);
      return new Response('{"ok":true}', { headers });
    }
    const m = url.pathname.match(/^\/s\/([a-z0-9]{8,32})$/);
    if (m) return new Response(JSON.stringify({ hits: await env.RUN.get(env.RUN.idFromName(m[1])).hits() }), { headers });
    return new Response("Undirect Tap Test recorder. https://undirect.matsuokengo.com/tap-test/\n", { headers: { "content-type": "text/plain" } });
  },
} satisfies ExportedHandler<Env>;
