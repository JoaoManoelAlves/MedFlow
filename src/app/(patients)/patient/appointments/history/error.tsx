"use client"

import { PageError } from "@/components/page-state"
import { Button } from "@/components/ui/button"

export default function AppointmentHistoryError({
  retry,
}: {
  retry: () => void
}) {
  return (
    <PageError message="Não foi possível carregar o histórico de consultas.">
      <Button type="button" onClick={retry}>
        Tentar novamente
      </Button>
    </PageError>
  )
}
