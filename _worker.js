/* PLO Reports Portal, used only by Cloudflare Pages (GitHub ignores this file).
   Cloudflare drops ".html" from addresses. The portal needs it on its version pages (v149.html),
   so this keeps the full address, and says "not found" for a version that is not there. */
export default {
  async fetch(request, env) {
    const u = new URL(request.url), m = /^\/(v\d+)(\.html)?$/i.exec(u.pathname);
    if (!m) return env.ASSETS.fetch(request);
    if (!m[2]) { u.pathname = "/" + m[1] + ".html"; return Response.redirect(u.href, 302); }
    u.pathname = "/" + m[1];
    return env.ASSETS.fetch(new Request(u.href, request));
  }
};
