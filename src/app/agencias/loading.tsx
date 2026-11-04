import { PageHeaderSkeleton } from "@/components/layout/page-header";
import { Skeleton } from "@/components/ui/misc";

/** Carga de `/agencias`: cabecera, filtros, lista y mapa. */
export default function AgenciesLoading() {
  return (
    <>
      <PageHeaderSkeleton />
      <div className="shell flex flex-col gap-8 section-y">
        <Skeleton className="h-40 rounded-lg" />
        <div className="grid gap-8 lg:grid-cols-12">
          <Skeleton className="h-96 rounded-lg lg:col-span-5" />
          <Skeleton className="hidden h-96 rounded-lg lg:col-span-7 lg:block" />
        </div>
      </div>
    </>
  );
}
