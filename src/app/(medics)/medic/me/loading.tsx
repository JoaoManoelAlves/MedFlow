import { Skeleton } from "@/components/ui/skeleton"

export default function MedicMeLoading() {
  return (
    <div className="w-full max-w-2xl space-y-6 self-start py-4" lang="pt-BR">
      <p role="status" className="sr-only">
        Carregando perfil…
      </p>
      <div className="space-y-2" aria-hidden="true">
        <Skeleton className="h-7 w-28" />
        <Skeleton className="h-8 w-36" />
      </div>
      <Skeleton className="h-40 w-full" aria-hidden="true" />
      <Skeleton className="h-40 w-full" aria-hidden="true" />
    </div>
  )
}
