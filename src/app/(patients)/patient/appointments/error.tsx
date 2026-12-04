"use client"

import { Button } from "@/components/ui/button"

export default function AppointmentsError({ retry }: { retry: () => void }) {
  return (
    <div className="space-y-4">
      <p role="alert">Não foi possível carregar os agendamentos.</p>
      <Button type="button" onClick={retry}>
        Tentar novamente
      </Button>
    </div>
  )
}
