import { ImageResponse } from "next/og";
import { LOGO_VARIANTS } from "@/components/brand/logo-paths";
import { BRAND_HEX } from "@/config/brand-colors";
import { SLOGAN } from "@/config/institution";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

const C = BRAND_HEX;

/**
 * Plantilla de imagen social: banda verde 900, logo en blanco, título grande y el corte
 * diagonal de marca en amarillo al pie. La usa la imagen social del sitio
 * (`src/app/opengraph-image.tsx`) y cualquier página que genere la suya.
 */
export function ogImage({ title, eyebrow }: { title: string; eyebrow?: string }) {
  const logo = LOGO_VARIANTS.full;
  const size = title.length > 60 ? 56 : title.length > 36 ? 68 : 80;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "64px 72px 120px",
        background: C["kw-green-900"],
        color: C["kw-white"],
        position: "relative",
      }}
    >
      <svg width="340" height={(340 * 100) / 454.44} viewBox={logo.viewBox} fill={C["kw-white"]}>
        {logo.paths.map((d, i) => (
          <path key={i} d={d} />
        ))}
      </svg>

      <div style={{ display: "flex", flexDirection: "column", gap: 20, maxWidth: 1000 }}>
        {eyebrow ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 16,
              fontSize: 26,
              fontWeight: 700,
              letterSpacing: 4,
              textTransform: "uppercase",
              color: C["kw-yellow-500"],
            }}
          >
            <div
              style={{ width: 40, height: 5, borderRadius: 4, background: C["kw-yellow-500"] }}
            />
            {eyebrow}
          </div>
        ) : null}
        <div style={{ fontSize: size, fontWeight: 700, lineHeight: 1.05, letterSpacing: -1 }}>
          {title}
        </div>
      </div>

      {/* Corte diagonal de marca: verde 500 y amarillo, como el «swoosh» de los banners. */}
      <svg
        width="1200"
        height="110"
        viewBox="0 0 1200 110"
        style={{ position: "absolute", left: 0, bottom: 0 }}
      >
        <polygon points="0,110 1200,10 1200,110" fill={C["kw-green-500"]} />
        <polygon points="0,110 1200,60 1200,110" fill={C["kw-yellow-500"]} />
      </svg>
      <div
        style={{
          position: "absolute",
          left: 72,
          bottom: 34,
          fontSize: 26,
          fontWeight: 700,
          color: C["kw-white"],
        }}
      >
        {SLOGAN}
      </div>
    </div>,
    OG_SIZE,
  );
}
