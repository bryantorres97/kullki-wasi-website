import { getHomePage } from "@/services/home.service";

// TEMPORAL (fase 3.a): comprueba que `getHomePage` se prerenderiza con "use cache".
// La portada real llega en la fase 5.
export default async function Home() {
  const home = await getHomePage();
  return (
    <main className="flex-1 p-8">
      <pre className="text-xs whitespace-pre-wrap">{JSON.stringify(home, null, 2)}</pre>
    </main>
  );
}
