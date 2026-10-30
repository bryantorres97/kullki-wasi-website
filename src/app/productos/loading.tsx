import { PageHeaderSkeleton } from "@/components/layout/page-header";
import { Skeleton } from "@/components/ui/misc";

/** Carga de cualquier página bajo `/productos`: cabecera y una rejilla de tarjetas. */
export default function ProductsLoading() {
  return (
    <>
      <PageHeaderSkeleton />
      <div className="shell grid gap-6 section-y sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="aspect-[4/5] rounded-lg" />
        ))}
      </div>
    </>
  );
}
