import mint from "../../src_bsc-mint-radar.mjs";
import indo from "../../src_indo-data-api.mjs";
import web from "../../src_web-tools-api.mjs";
import doc from "../../src_doc-text-utils.mjs";
import comp from "../../src_compliance-api.mjs";
import verdict from "../../src_token-verdict-api.mjs";
const ROUTES = {
  "bsc-mint-radar": mint, "indo-data-api": indo, "web-tools-api": web,
  "doc-text-utils": doc, "compliance-api": comp, "token-verdict-api": verdict,
};
export const config = { runtime: "edge" };
export default async function handler(req) {
  const url = new URL(req.url);
  let parts = url.pathname.split("/").filter(Boolean);
  if (parts[0] === "api") parts = parts.slice(1);
  const key = parts[0];
  if (key && ROUTES[key]) {
    const inner = new Request(new URL("/" + parts.slice(1).join("/") + url.search, "https://shop/"), req);
    return await ROUTES[key].fetch(inner, {});
  }
  return new Response(JSON.stringify({shop:"kamajaya-agents", products:Object.keys(ROUTES), status:"ok", debug_path:url.pathname, note:"use /api/<product>/<path>"}), {status:200, headers:{"content-type":"application/json"}});
}
