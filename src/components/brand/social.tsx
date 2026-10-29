import { cn } from "@/lib/utils/cn";
import { SOCIAL_PATHS, STORE_PATHS, type SocialNetwork } from "./social-paths";

export function SocialIcon({ network, className }: { network: SocialNetwork; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
      focusable="false"
      className={cn("size-5", className)}
    >
      <path d={SOCIAL_PATHS[network].path} />
    </svg>
  );
}

export interface SocialLink {
  network: SocialNetwork;
  href: string;
}

/** Enlaces a redes. Solo se pintan las redes con URL: el CMS decide cuáles existen. */
export function SocialIcons({
  links,
  tone = "dark",
  className,
}: {
  links: readonly SocialLink[];
  tone?: "dark" | "light";
  className?: string;
}) {
  if (links.length === 0) return null;
  return (
    <ul className={cn("flex flex-wrap items-center gap-2", className)}>
      {links.map(({ network, href }) => (
        <li key={network}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              "inline-flex size-11 items-center justify-center rounded-full transition-colors focus-visible:focus-ring",
              tone === "dark"
                ? "bg-white/10 text-white hover:bg-accent-500 hover:text-ink"
                : "bg-brand-50 text-brand-700 hover:bg-brand-600 hover:text-white",
            )}
          >
            <SocialIcon network={network} />
            <span className="sr-only">
              {SOCIAL_PATHS[network].title} de Kullki Wasi (abre en otra pestaña)
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

/**
 * Botones de descarga de la app. Las URLs llegan de Strapi; sin URL no se pinta el botón
 * (pregunta abierta al cliente: enlaces de App Store y Google Play).
 */
export function AppStoreButtons({
  appStoreUrl,
  playStoreUrl,
  className,
}: {
  appStoreUrl?: string;
  playStoreUrl?: string;
  className?: string;
}) {
  const stores = [
    playStoreUrl && {
      key: "googleplay" as const,
      href: playStoreUrl,
      top: "Disponible en",
      name: "Google Play",
    },
    appStoreUrl && {
      key: "apple" as const,
      href: appStoreUrl,
      top: "Descárgala en",
      name: "App Store",
    },
  ].filter(Boolean) as { key: keyof typeof STORE_PATHS; href: string; top: string; name: string }[];

  if (stores.length === 0) return null;

  return (
    <div className={cn("flex flex-wrap gap-3", className)}>
      {stores.map((s) => (
        <a
          key={s.key}
          href={s.href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-14 items-center gap-3 rounded-md bg-ink px-5 text-white transition-colors hover:bg-brand-900 focus-visible:focus-ring"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className="size-6">
            <path d={STORE_PATHS[s.key].path} />
          </svg>
          <span className="flex flex-col leading-tight">
            <span className="text-[0.6875rem]">{s.top}</span>
            <span className="font-display text-lg font-semibold">{s.name}</span>
          </span>
          <span className="sr-only"> (abre en otra pestaña)</span>
        </a>
      ))}
    </div>
  );
}
