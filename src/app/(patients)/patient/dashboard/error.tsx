"use client"

import { PageError } from "@/components/page-state"
import { Button } from "@/components/ui/button"

export default function DashboardError({ retry }: { retry: () => void }) {
  return (
    <PageError message="Não foi possível carregar o painel do paciente.">
      <Button type="button" onClick={retry}>
        Tentar novamente
      </Button>
    </PageError>
  )
}
