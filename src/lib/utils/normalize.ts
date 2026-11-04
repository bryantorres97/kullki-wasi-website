/** Sin tildes ni mayúsculas, para que «auditoria» encuentre «Auditoría». */
export const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
