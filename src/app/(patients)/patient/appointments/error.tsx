"use client"

import { PageError } from "@/components/page-state"
import { Button } from "@/components/ui/button"

export default function AppointmentsError({ retry }: { retry: () => void }) {
  return (
    <PageError message="Não foi possível carregar os agendamentos.">
      <Button type="button" onClick={retry}>
        Tentar novamente
      </Button>
    </PageError>
  )
}
