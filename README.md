# kullki-wasi-website

Sitio público de la Cooperativa de Ahorro y Crédito Kullki Wasi Ltda.: **Next.js 16.5**, React 19,
Tailwind 4 y TypeScript. El contenido viene de Strapi (`kullki-wasi-cms`).

## Arrancar

Requisitos: Node 24 y pnpm 12.

```bash
pnpm install
cp .env.example .env.local   # cada variable está explicada en el archivo
pnpm dev                     # http://localhost:3000, con el CMS encendido
```

Sin CMS se puede trabajar con datos de prueba: `pnpm cms:fixtures` en otra terminal, con
`STRAPI_URL=http://127.0.0.1:1338` y cualquier valor en `STRAPI_API_TOKEN`. Es de solo lectura: los
formularios no se guardan.

## Comandos

| Comando                            | Qué hace                                                                            |
| ---------------------------------- | ----------------------------------------------------------------------------------- |
| `pnpm dev` / `build` / `start`     | Desarrollo / compilar / servir lo compilado. `build` necesita el CMS o los fixtures |
| `pnpm lint` / `typecheck` / `test` | Calidad y pruebas unitarias                                                         |
| `pnpm test:e2e`                    | Playwright en móvil y escritorio: flujos, accesibilidad, SEO, teclado y seguridad   |
| `pnpm cms:fixtures`                | CMS de prueba en el puerto 1338                                                     |

## Cómo fluyen los datos

```
Strapi → lib/strapi (cliente y esquemas Zod) → mappers → services ("use cache" + etiquetas) → páginas
```

Al publicar, Strapi llama a `POST /api/revalidate`, que invalida las etiquetas del contenido cambiado.

**Añadir un tipo de contenido:** esquema (`lib/strapi/schemas`) → tipo (`types/domain`) → mapper → service con
`cacheTag` → etiqueta en `TAGS_BY_MODEL` (`lib/strapi/revalidation.ts`) → fixture y caso en
`services/contract.test.ts` → `STATIC_ROUTES` (`config/routes.ts`) si estrena página.

**Cambiar una tasa:** solo en el panel de Strapi, nunca en el código. En `product.creditTerms` los créditos y en
`simulator-settings` la matriz de inversión. Si algún valor no es válido, el simulador se desactiva solo.

**Añadir un servicio externo:** sumar su origen a la CSP en `src/config/security-headers.ts`.

## CI

Cada PR pasa lint, tipos, pruebas, auditoría de dependencias, build, e2e y Lighthouse móvil. Usa los
fixtures, así que no necesita secretos ni un CMS desplegado.

La documentación completa del proyecto (arquitectura, páginas, componentes, pendientes y despliegue) está en
la carpeta `docs/` del espacio de trabajo, fuera de este repositorio.
