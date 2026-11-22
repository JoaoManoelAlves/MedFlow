import { Skeleton } from "@/components/ui/skeleton";

// Next exibe este arquivo automaticamente enquanto o page.tsx busca dados.
export default function Loading() {
  return (
    <main className="mx-auto max-w-2xl space-y-6 p-6">
      <Skeleton className="h-8 w-40" />
      <Skeleton className="h-36 w-full" />
      <Skeleton className="h-52 w-full" />
    </main>
  );
}