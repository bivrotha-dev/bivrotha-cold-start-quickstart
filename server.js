// Cold-start demo (PRO-5): a first-time visitor who granted network personalization sees
// network-derived interests on their very first page. No dependencies: `node server.js`.
//
//   BIVROTHA_PROPERTY_ID=... BIVROTHA_API_KEY=bvk_... BIVROTHA_PROPERTY_KEY=bvp_... node server.js
//
// The secret stays on this server; the page only ever holds the public property key.
import { readFileSync } from "node:fs";
import { createServer } from "node:http";

const EDGE = process.env.BIVROTHA_BASE_URL ?? "https://edge.bivrotha.com";
const PROPERTY = process.env.BIVROTHA_PROPERTY_ID ?? "";
const SECRET = process.env.BIVROTHA_API_KEY ?? "";
const PUBLIC_KEY = process.env.BIVROTHA_PROPERTY_KEY ?? "";
if (!PROPERTY || !SECRET || !PUBLIC_KEY) {
  console.error("set BIVROTHA_PROPERTY_ID, BIVROTHA_API_KEY and BIVROTHA_PROPERTY_KEY");
  process.exit(1);
}
const page = readFileSync(new URL("./index.html", import.meta.url), "utf8").replace(
  "__PROPERTY_KEY__",
  JSON.stringify(PUBLIC_KEY),
);

// Records the visitor's banner choice as consent. `personalization_network` is the scope that
// lets other network sites' signals personalise for them; `personalization` covers this site.
async function recordConsent(subject, network) {
  const grant = network ? ["personalization", "personalization_network"] : ["personalization"];
  const res = await fetch(`${EDGE}/v1/consent/${encodeURIComponent(subject)}`, {
    method: "PUT",
    headers: {
      "content-type": "application/json",
      "x-bivrotha-property": PROPERTY,
      "x-bivrotha-secret": SECRET,
    },
    body: JSON.stringify({ grant, noticeVersion: "cold-start-demo" }),
  });
  return res.status;
}

createServer(async (req, res) => {
  if (req.method === "POST" && req.url === "/consent") {
    let raw = "";
    for await (const chunk of req) raw += chunk;
    let b;
    try {
      b = JSON.parse(raw);
    } catch {
      b = null;
    }
    if (!b || typeof b.subject !== "string" || b.subject.length > 200) {
      res.writeHead(400).end("subject required");
      return;
    }
    const status = await recordConsent(b.subject, b.network === true).catch(() => 502);
    res.writeHead(status < 300 ? 204 : 502).end();
    return;
  }
  res.writeHead(200, { "content-type": "text/html; charset=utf-8" }).end(page);
}).listen(Number(process.env.PORT ?? 3000), () => console.log("http://localhost:3000"));
