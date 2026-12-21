/** Marca que deja la semilla del CMS en los textos que la cooperativa aún no entrega. */
export const DRAFT_MARK = "TODO-CONTENIDO";

/** Un texto que aún lleva la marca de la semilla no se muestra: mejor nada que una nota interna. */
export const publishedText = (value: string | undefined) =>
  value && !value.includes(DRAFT_MARK) ? value : undefined;

/** Un texto legal vacío o provisional no se publica: la página avisa de que está en revisión. */
export const isLegalDraft = (body: string) => !body.trim() || body.includes(DRAFT_MARK);
