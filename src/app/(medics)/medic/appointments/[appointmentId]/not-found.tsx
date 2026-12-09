import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"

export default function AppointmentNotFound() {
  return (
    <main>
      <Card className="max-w-2xl">
        <CardHeader>
          <h1 className="page-title">Atendimento não encontrado</h1>
          <p className="text-muted-foreground">
            Volte aos agendamentos para consultar os atendimentos disponíveis.
          </p>
        </CardHeader>
        <CardContent>
          <Link href="/medic/appointments" className={buttonVariants()}>
            Voltar aos agendamentos
          </Link>
        </CardContent>
      </Card>
    </main>
  )
}
