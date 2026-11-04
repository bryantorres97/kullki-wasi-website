import { PageHeaderSkeleton } from "@/components/layout/page-header";
import { Skeleton } from "@/components/ui/misc";

/** Carga de `/quejas-reclamos`: cabecera, guía y formulario. */
export default function ComplaintsLoading() {
  return (
    <>
      <PageHeaderSkeleton />
      <div className="shell grid gap-10 section-y lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <Skeleton className="h-96 rounded-lg" />
        <Skeleton className="h-96 rounded-xl" />
      </div>
    </>
  );
}
