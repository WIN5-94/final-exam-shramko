// Entry point for Cloudflare Workers ("npx wrangler deploy").
// /api/... goes to the server code in functions/api, everything else is the static site.
import { onRequest } from "./functions/api/[[route]].js";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      const route = url.pathname.slice("/api/".length).split("/").filter(Boolean);
      return onRequest({ request, env, params: { route } });
    }
    return env.ASSETS.fetch(request);
  }
};
