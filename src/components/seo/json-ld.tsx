/**
 * Inserta datos estructurados. `<` se escapa para que un texto del CMS con `</script>` no
 * pueda cerrar la etiqueta e inyectar HTML.
 */
export function JsonLd({ data }: { data: object | null }) {
  if (!data) return null;
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
