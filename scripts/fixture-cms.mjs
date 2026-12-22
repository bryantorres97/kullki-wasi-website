/**
 * CMS de mentira para el CI: sirve los fixtures de `src/lib/strapi/__fixtures__` con las rutas de
 * Strapi, para hacer `build` y e2e sin CMS desplegado ni secretos. Solo lectura.
 *
 *   pnpm cms:fixtures   →   STRAPI_URL=http://127.0.0.1:1338
 *
 * El nombre del archivo es el del endpoint. Aplica los filtros `$eq` (los únicos que usa el
 * sitio) y `fields` (el esquema de tasas rechaza campos de más). Ignora `sort`, `pagination` y el
 * detalle de `populate`: los fixtures ya vienen poblados y en orden.
 */
import { readFileSync, readdirSync } from "node:fs";
import { createServer } from "node:http";

const PORT = Number(process.env.FIXTURE_CMS_PORT ?? 1338);
const DIR = new URL("../src/lib/strapi/__fixtures__/", import.meta.url);

const fixtures = new Map(
  readdirSync(DIR)
    .filter((file) => file.endsWith(".json"))
    .map((file) => [file.replace(/\.json$/, ""), JSON.parse(readFileSync(new URL(file, DIR)))]),
);

function reply(res, status, body) {
  res.writeHead(status, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
}

const fail = (res, status, message) =>
  reply(res, status, { data: null, error: { status, name: "FixtureCms", message, details: {} } });

/** Con `fields`, Strapi devuelve los identificadores, esos campos y lo poblado. */
function pickFields(item, params) {
  const keys = [...params.keys()];
  const fields = keys.filter((key) => /^fields\[\d+\]$/.test(key)).map((key) => params.get(key));
  if (!fields.length) return item;
  const populated = keys.map((key) => /^populate\[(\w+)\]/.exec(key)?.[1]).filter(Boolean);
  const wanted = new Set(["id", "documentId", ...fields, ...populated]);
  return Object.fromEntries(Object.entries(item).filter(([key]) => wanted.has(key)));
}

createServer((req, res) => {
  const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
  if (url.pathname === "/_health") return res.writeHead(204).end();
  if (req.method !== "GET") return fail(res, 403, "El CMS de fixtures es de solo lectura");

  const fixture = fixtures.get(url.pathname.replace(/^\/api\//, ""));
  if (!fixture) return fail(res, 404, `Sin fixture para ${url.pathname}`);
  if (!Array.isArray(fixture.data)) return reply(res, 200, fixture);

  let data = fixture.data;
  for (const [key, value] of url.searchParams) {
    if (!key.startsWith("filters")) continue;
    const field = /^filters\[(\w+)\]\[\$eq\]$/.exec(key)?.[1];
    // Fallar es mejor que devolver de más: un filtro nuevo hay que añadirlo aquí.
    if (!field) return fail(res, 400, `Filtro no admitido por el CMS de fixtures: ${key}`);
    data = data.filter((item) => String(item[field]) === value);
  }
  reply(res, 200, { ...fixture, data: data.map((item) => pickFields(item, url.searchParams)) });
}).listen(PORT, "127.0.0.1", () => console.log(`CMS de fixtures en http://127.0.0.1:${PORT}`));
