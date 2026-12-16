// Серверная часть для Sites. ASSETS подставляет build.mjs.
const target = "https://plc-moldova.early-badge-6163.chatgpt.site/api/request";

async function forward(request) {
  if (!request.headers.get("Content-Type")?.startsWith("application/json") ||
      Number(request.headers.get("Content-Length")) > 16000) {
    return Response.json({ok:false}, {status:400});
  }
  try {
    const body = await request.text();
    if (new TextEncoder().encode(body).length > 16000) return new Response(null,{status:413});
    const result = await fetch(target, {
      method:"POST", headers:{"Content-Type":"application/json"}, body, redirect:"error"
    });
    if (result.ok && (await result.json()).ok === true) return Response.json({ok:true});
    return Response.json({ok:false}, {status:result.status === 400 ? 400 : 502});
  } catch {
    return Response.json({ok:false}, {status:502});
  }
}

export default {
  async fetch(request) {
    const path = new URL(request.url).pathname;
    if (path === "/api/request" && request.method === "POST") return forward(request);
    const file = ASSETS[path === "/" ? "/index.html" : path];
    if (!file || !["GET","HEAD"].includes(request.method)) return new Response("404",{status:404});
    const [type, content] = file;
    const body = type === "image/png" ? Uint8Array.from(atob(content), c => c.charCodeAt(0)) : content;
    return new Response(request.method === "HEAD" ? null : body, {
      headers:{"Content-Type":type, "X-Robots-Tag":"noindex", "Cache-Control":"no-cache"}
    });
  }
};
