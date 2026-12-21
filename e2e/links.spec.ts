import { expect, test } from "@playwright/test";

/** Lo que React deja en el HTML de `notFound()` cuando la respuesta ya salió con un 200. */
const NOT_FOUND_MARK = "NEXT_HTTP_ERROR_FALLBACK;404";
const PARALLEL = 4;

/**
 * Enlaces internos de una página: los `<a>` y los `href` de los datos que recibe el
 * navegador, donde están los de diapositivas del carrusel y menús todavía sin pintar.
 */
function internalLinks(html: string): string[] {
  const found = [
    ...html.matchAll(/<a\s[^>]*?href="(\/[^"]*)"/g),
    ...html.matchAll(/\\"href\\":\\"(\/[^"\\]*)/g),
  ];
  return found
    .map((match) => match[1]!.replaceAll("&amp;", "&").split(/[?#]/)[0]!)
    .filter((path) => !path.startsWith("//") && !path.startsWith("/_next/"))
    .map((path) => path.replace(/(.)\/$/, "$1"));
}

test("ningún enlace interno está roto", async ({ request, isMobile }) => {
  test.skip(isMobile, "el HTML es el mismo en móvil y escritorio");
  // En desarrollo cada ruta se compila en la primera visita.
  test.setTimeout(240_000);

  const linkedFrom = new Map<string, string>([["/", "(inicio)"]]);
  const broken: string[] = [];
  let queue = ["/"];

  while (queue.length) {
    const next: string[] = [];
    for (let i = 0; i < queue.length; i += PARALLEL) {
      await Promise.all(
        queue.slice(i, i + PARALLEL).map(async (path) => {
          const response = await request.get(path, { timeout: 60_000 });
          const isHtml = response.headers()["content-type"]?.includes("text/html");
          const body = isHtml ? await response.text() : "";
          if (!response.ok() || body.includes(NOT_FOUND_MARK)) {
            broken.push(`${path} (enlazada desde ${linkedFrom.get(path)})`);
            return;
          }
          for (const link of internalLinks(body)) {
            if (linkedFrom.has(link)) continue;
            linkedFrom.set(link, path);
            next.push(link);
          }
        }),
      );
    }
    queue = next;
  }

  expect(broken).toEqual([]);
  // Si el recorrido se corta, la prueba pasaría sin haber mirado nada.
  expect(linkedFrom.size).toBeGreaterThan(40);
});
