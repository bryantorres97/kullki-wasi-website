/**
 * Páginas del sitio anterior (inventario del 2026-12-22, tomado de su código público).
 *
 * Enrutaba con `#` (`www.kullkiwasi.com.ec/#/quienes`), y el navegador nunca envía esa parte al
 * servidor: las redirecciones 301 de `next.config.ts` no pueden verla. Los enlaces compartidos
 * llegan todos a la portada y `LegacyHashRedirect` los lleva a su página actual.
 *
 * Sin equivalente (se quedan en la portada): `rifa` y `paginas`.
 */
const LEGACY_ROUTES: Readonly<Record<string, string>> = {
  quienes: "/nosotros",
  gobernanza: "/nosotros/gobernanza",
  responsabilidad: "/nosotros/responsabilidad-social",
  trabajano: "/nosotros/trabaja-con-nosotros",
  formulario: "/nosotros/trabaja-con-nosotros",
  transparencia: "/transparencia",
  educacion: "/educacion-financiera",
  seguridad: "/educacion-financiera",
  quejas: "/quejas-reclamos",
  contacto: "/contacto",
  contactcenter: "/contacto",
  servicios: "/productos/servicios",
  inversiones: "/productos/inversiones",
  ahovi: "/productos/ahorros/ahorro-a-la-vista",
  ahohor: "/productos/ahorros/ahorro-hormiguita",
  ahodo: "/productos/ahorros/ahorro-domicilio",
  ahoco: "/productos/ahorros/ahorro-cooperativo",
  ahoemp: "/productos/ahorros/ahorro-empresarial",
  ahoeco: "/productos/ahorros/ahorro-ecologico",
  // «Ahorro Programado» ya no está en el catálogo.
  ahopro: "/productos/ahorros",
  cuentab: "/productos/ahorros/cuenta-basica",
  creaut: "/productos/creditos/credi-auto",
  crecon: "/productos/creditos/consumo",
  creef: "/productos/creditos/credi-efectivo",
  crein: "/productos/creditos/credi-inversion",
};

export const LEGACY_TARGETS: readonly string[] = Object.values(LEGACY_ROUTES);

/** Ruta actual de un `#/pagina` antiguo; `null` si no lo es o no tiene equivalente. */
export function legacyTarget(hash: string): string | null {
  const page = /^#\/([a-z]+)\/?(?:\?.*)?$/i.exec(hash)?.[1]?.toLowerCase();
  return page && Object.hasOwn(LEGACY_ROUTES, page) ? LEGACY_ROUTES[page]! : null;
}
