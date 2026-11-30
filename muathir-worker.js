// Cloudflare Worker: وسيط آمن بين «أثر» وواجهة Claude (المفتاح يبقى سرًّا هنا ولا يظهر في الصفحة)
// الإعداد: wrangler secret put ANTHROPIC_API_KEY  |  ALLOW_ORIGIN = أصل موقعك فقط، بدون مسار وبدون "/" في الآخر
// مثال: https://username.github.io   (وليس https://username.github.io/repo/)
// ثم ضع عنوان الـ Worker الكامل في ثابت MUA داخل index.html، مثل: https://muathir.xxxx.workers.dev
const J = {"content-type": "application/json"};
export default {
  async fetch(req, env) {
    const cors = {"Access-Control-Allow-Origin": env.ALLOW_ORIGIN || "*", "Access-Control-Allow-Methods": "POST,OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400"};
    const err = (status, msg) => new Response(JSON.stringify({error: msg}), {status, headers: {...cors, ...J}});
    if (req.method === "OPTIONS") return new Response(null, {status: 204, headers: cors});
    if (req.method !== "POST") return err(405, "method not allowed");
    if (!env.ANTHROPIC_API_KEY) return err(500, "ANTHROPIC_API_KEY غير مضبوط في الـ Worker");
    let b; try { b = await req.json(); } catch { return err(400, "bad request"); }
    if (!Array.isArray(b.messages)) return err(400, "bad request");
    const body = {model: "claude-sonnet-5-5", max_tokens: 1200, system: String(b.system || "").slice(0, 6000), messages: b.messages, ...(b.tools ? {tools: b.tools} : {})};
    if (JSON.stringify(body).length > 150000) return err(413, "too large");
    let r;
    try {
      r = await fetch("https://api.anthropic.com/v1/messages", {method: "POST", headers: {...J, "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01"}, body: JSON.stringify(body)});
    } catch (e) { return err(502, "تعذّر الوصول إلى Claude"); }
    return new Response(r.body, {status: r.status, headers: {...cors, ...J}});
  }
};
