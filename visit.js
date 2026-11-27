/* Cookie-free page-view beacon for See the Systems.
 * Reports a path and referrer to the same self-hosted collector used by
 * shopconvergence.com. The collector hashes the IP and user-agent, then drops
 * them; nothing identifying is stored. This file does not write to the page
 * and does not set a tracking cookie. Opening a page with ?qa=1 sets a
 * functional ss_qa=1 cookie (value is always 1) so later loads from this
 * browser are marked internal and left out of the public counts. ?qa=0 clears it.
 */
(function () {
  var COLLECT = "https://oneshop-desk-production.up.railway.app/api/visit/collect";
  if (!/^https?:$/.test(location.protocol)) return;
  var search = location.search || "";
  var qaOn = /(?:^|[?&])qa=1(?:&|$)/.test(search);
  var qaOff = /(?:^|[?&])qa=0(?:&|$)/.test(search);
  try {
    var secure = location.protocol === "https:" ? "; Secure" : "";
    if (qaOn) document.cookie = "ss_qa=1; Max-Age=2592000; Path=/; SameSite=Lax" + secure;
    if (qaOff) document.cookie = "ss_qa=; Max-Age=0; Path=/; SameSite=Lax" + secure;
  } catch (e) {}
  var qa = qaOn || (!qaOff && /(?:^|;\s*)ss_qa=1(?:;|$)/.test(document.cookie || ""));
  var payload = JSON.stringify({
    site: "seethesystems",
    path: location.pathname || "/",
    referrer: document.referrer || "",
    qa: qa
  });
  // credentials: "omit" so a desk sign-in cookie is never attached. fetch is first
  // because sendBeacon always uses credentials "include" and can trip CORS.
  try {
    fetch(COLLECT, {
      method: "POST",
      body: payload,
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      mode: "cors",
      credentials: "omit"
    }).catch(function () {});
    return;
  } catch (e) {}
  try {
    if (navigator.sendBeacon) {
      navigator.sendBeacon(COLLECT, new Blob([payload], { type: "text/plain" }));
    }
  } catch (e2) {}
})();
