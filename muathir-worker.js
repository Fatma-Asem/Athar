// Cloudflare Worker: وسيط آمن بين «أثر» وواجهة Claude (المفتاح يبقى سرًّا هنا ولا يظهر في الصفحة)
// الإعداد: wrangler secret put ANTHROPIC_API_KEY  |  ALLOW_ORIGIN = عنوان موقعك (مثال https://yoursite.com)
// ثم ضع عنوان الـ Worker في ثابت MUA داخل index.html.
export default {
  async fetch(req, env) {
    const cors = {"Access-Control-Allow-Origin": env.ALLOW_ORIGIN || "*", "Access-Control-Allow-Methods": "POST,OPTIONS", "Access-Control-Allow-Headers": "Content-Type"};
    if (req.method === "OPTIONS") return new Response(null, {headers: cors});
    if (req.method !== "POST") return new Response("", {status: 405, headers: cors});
    let b; try { b = await req.json(); } catch { return new Response("bad request", {status: 400, headers: cors}); }
    if (!Array.isArray(b.messages)) return new Response("bad request", {status: 400, headers: cors});
    const body = {model: "claude-sonnet-5-5", max_tokens: 1200, system: String(b.system || "").slice(0, 6000), messages: b.messages, ...(b.tools ? {tools: b.tools} : {})};
    if (JSON.stringify(body).length > 150000) return new Response("too large", {status: 413, headers: cors});
    const r = await fetch("https://api.anthropic.com/v1/messages", {method: "POST", headers: {"content-type": "application/json", "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01"}, body: JSON.stringify(body)});
    return new Response(r.body, {status: r.status, headers: {...cors, "content-type": "application/json"}});
  }
};
