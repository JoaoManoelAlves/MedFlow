"use client"

import { Button } from "@/components/ui/button"

export default function PrescriptionsError({ reset }: { reset: () => void }) {
  return (
    <div className="space-y-4">
      <p role="alert">Não foi possível carregar as prescrições.</p>
      <Button type="button" onClick={reset}>
        Tentar novamente
      </Button>
    </div>
  )
}
