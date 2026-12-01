import http from "node:http";
import mint from "./src_bsc-mint-radar.mjs";
import indo from "./src_indo-data-api.mjs";
import web from "./src_web-tools-api.mjs";
import doc from "./src_doc-text-utils.mjs";
import comp from "./src_compliance-api.mjs";
import verdict from "./src_token-verdict-api.mjs";
const ROUTES = {
  "bsc-mint-radar": mint, "indo-data-api": indo, "web-tools-api": web,
  "doc-text-utils": doc, "compliance-api": comp, "token-verdict-api": verdict,
};
const PORT = Number(process.env.PORT ?? 8080);
const SKIP = new Set(["connection","keep-alive","transfer-encoding","content-length"]);
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost:" + PORT);
    const parts = url.pathname.split("/").filter(Boolean);
    const key = parts[0];
    const mod = key && ROUTES[key];
    if (!mod) {
      const b = Buffer.from(JSON.stringify({shop:"kamajaya-agents", products:Object.keys(ROUTES), status:"ok"}));
      res.writeHead(200, {"content-type":"application/json", "content-length": String(b.length)});
      return res.end(b);
    }
    const body = await new Promise((ok) => { const c=[]; req.on("data",d=>c.push(d)); req.on("end",()=>ok(Buffer.concat(c))); req.on("error",()=>ok(Buffer.alloc(0))); });
    const inner = new Request(new URL("/" + parts.slice(1).join("/") + url.search, "https://shop/"), {
      method: req.method,
      headers: Object.entries(req.headers).filter(([k]) => !SKIP.has(k)),
      body: ["GET","HEAD"].includes(req.method) ? undefined : body,
      duplex: "half",
    });
    const out = await mod.fetch(inner, {});
    const buf = Buffer.from(await out.arrayBuffer());
    const hdrs = {};
    out.headers.forEach((v, k) => { if (!SKIP.has(k)) hdrs[k] = v; });
    hdrs["content-length"] = String(buf.length);
    res.writeHead(out.status, hdrs);
    res.end(buf);
  } catch (e) {
    console.error("REQ-ERR", e.stack || e.message);
    try { res.writeHead(500, {"content-type":"text/plain"}); res.end("error: " + e.message); } catch {}
  }
});
server.listen(PORT, () => console.log("SHOP LISTENING " + PORT));
