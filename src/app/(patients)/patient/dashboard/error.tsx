"use client"

import { Button } from "@/components/ui/button"

export default function DashboardError({ retry }: { retry: () => void }) {
  return (
    <div className="space-y-4">
      <p role="alert">Não foi possível carregar o painel do paciente.</p>
      <Button type="button" onClick={retry}>
        Tentar novamente
      </Button>
    </div>
  )
}
