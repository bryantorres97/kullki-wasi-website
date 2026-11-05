import { HEADER_LINKS } from "@/config/navigation.fallback";
import type { Feature, Link } from "@/types/domain/shared";
import type { NavItem, Navigation } from "@/types/domain/site";

/**
 * Convierte la `navigation` del CMS en la estructura del header.
 *
 * El CMS guarda una lista plana de grupos (Ahorros, Créditos, Inversiones, Servicios,
 * Nosotros). El header los presenta distinto: los grupos bajo `/productos` se funden en un
 * único mega-menú «Productos», salvo Servicios, que por decisión del cliente es un menú propio
 * como el resto de grupos con hijos. Los enlaces directos (`HEADER_LINKS`) se intercalan sin
 * repetir lo que ya está en un menú.
 */

export interface HeaderMenu {
  label: string;
  href?: string;
  groups: NavItem[];
  featured?: Feature;
}

export interface HeaderNav {
  /** Mega-menú «Productos». Ausente si el CMS no define ningún grupo de productos. */
  products?: HeaderMenu;
  /** Menús desplegables restantes (Nosotros…), en el orden del CMS. */
  menus: HeaderMenu[];
  /** Enlaces directos. */
  links: Link[];
}

export const PRODUCTS_PATH = "/productos";
export const SERVICES_PATH = "/productos/servicios";

const isProductGroup = (item: NavItem) =>
  item.href !== SERVICES_PATH &&
  (item.href === PRODUCTS_PATH || !!item.href?.startsWith(`${PRODUCTS_PATH}/`));

export function buildHeaderNav(navigation: Navigation): HeaderNav {
  const productGroups = navigation.main.filter((item) => isProductGroup(item));
  const others = navigation.main.filter((item) => !isProductGroup(item));

  const menus: HeaderMenu[] = others
    .filter((item) => item.children.length > 0)
    .map((item) => ({
      label: item.label,
      href: item.href,
      groups: [item],
      featured: item.featured,
    }));

  const plain: Link[] = others
    .filter((item) => item.children.length === 0 && item.href)
    .map((item) => ({ label: item.label, href: item.href!, external: false, variant: "link" }));

  // Un enlace directo que ya es el destino de un menú sobra (p. ej. «Nosotros»).
  const menuHrefs = new Set(menus.map((menu) => menu.href));
  const links = dedupeByHref([...plain, ...HEADER_LINKS]).filter(
    (item) => !menuHrefs.has(item.href),
  );

  return {
    products: productGroups.length
      ? {
          label: "Productos",
          href: PRODUCTS_PATH,
          groups: productGroups,
          featured: productGroups.find((group) => group.featured)?.featured,
        }
      : undefined,
    menus,
    links,
  };
}

function dedupeByHref(links: Link[]): Link[] {
  const seen = new Set<string>();
  return links.filter((item) => (seen.has(item.href) ? false : (seen.add(item.href), true)));
}

/**
 * ¿La ruta actual corresponde a este enlace? Exacto para la portada; por prefijo de
 * segmento para el resto (`/productos/creditos/consumo` activa `/productos/creditos`, pero
 * `/agencias-viejas` no activa `/agencias`). La query string del enlace se ignora.
 */
export function isActivePath(pathname: string, href: string): boolean {
  if (/^(https?:)?\/\//.test(href)) return false;
  const target = href.split(/[?#]/)[0]!.replace(/\/+$/, "") || "/";
  if (target === "/") return pathname === "/";
  return pathname === target || pathname.startsWith(`${target}/`);
}

/** El enlace exacto (no un ancestro) que corresponde a la página actual: `aria-current`. */
export function isCurrentPage(pathname: string, href: string): boolean {
  const target = href.split(/[?#]/)[0]!.replace(/\/+$/, "") || "/";
  return pathname.replace(/\/+$/, "") === target || (target === "/" && pathname === "/");
}
