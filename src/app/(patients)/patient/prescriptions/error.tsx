"use client"

import { PageError } from "@/components/page-state"
import { Button } from "@/components/ui/button"

export default function PrescriptionsError({ retry }: { retry: () => void }) {
  return (
    <PageError message="Não foi possível carregar as prescrições.">
      <Button type="button" onClick={retry}>
        Tentar novamente
      </Button>
    </PageError>
  )
}
