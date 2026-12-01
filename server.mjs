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
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost:" + PORT);
    const parts = url.pathname.split("/").filter(Boolean);
    const key = parts[0];
    if (key && ROUTES[key]) {
      const body = await new Promise((ok) => { let c=[]; req.on("data",d=>c.push(d)); req.on("end",()=>ok(Buffer.concat(c))); req.on("error",()=>ok(Buffer.alloc(0))); });
      const inner = new Request(new URL("/" + parts.slice(1).join("/") + url.search, "https://shop/"), {
        method: req.method,
        headers: Object.entries(req.headers).filter(([k])=>k!=="host").map(([k,v])=>[k,v]),
        body: ["GET","HEAD"].includes(req.method) ? undefined : body,
        duplex: "half",
      });
      const out = await ROUTES[key].fetch(inner, {});
      res.writeHead(out.status, Object.fromEntries(out.headers));
      res.end(await out.arrayBuffer());
    } else {
      res.writeHead(200, {"content-type":"application/json"});
      res.end(JSON.stringify({shop:"kamajaya-agents", products:Object.keys(ROUTES), status:"ok"}));
    }
  } catch (e) {
    res.writeHead(500); res.end("error: " + e.message);
  }
});
server.listen(PORT, () => console.log("SHOP LISTENING " + PORT));
