import mod from "./src_doc-text-utils.mjs";
Deno.serve({port: 8077}, (req) => mod.fetch(req, {}));
