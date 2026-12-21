/** Marca que deja la semilla del CMS en los textos que la cooperativa aún no entrega. */
const DRAFT_MARK = "TODO-CONTENIDO";

/** Un texto legal vacío o provisional no se publica: la página avisa de que está en revisión. */
export const isLegalDraft = (body: string) => !body.trim() || body.includes(DRAFT_MARK);
