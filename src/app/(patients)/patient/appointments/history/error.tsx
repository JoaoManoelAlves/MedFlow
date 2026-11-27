"use client"

import { Button } from "@/components/ui/button"

export default function AppointmentHistoryError({
  reset,
}: {
  reset: () => void
}) {
  return (
    <div className="space-y-4">
      <p role="alert">Não foi possível carregar o histórico de consultas.</p>
      <Button type="button" onClick={reset}>
        Tentar novamente
      </Button>
    </div>
  )
}
