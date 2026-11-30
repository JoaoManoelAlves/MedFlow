import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"
import { requireDoctor } from "@/lib/medic-appointments"

export default async function MedicDashboard() {
  await requireDoctor()

  return (
    <main className="w-full max-w-5xl space-y-4 self-start py-4">
      <h1 className="text-2xl font-semibold">Painel médico</h1>
      <div className="flex flex-wrap gap-2">
        <Link href="/medic/appointments" className={buttonVariants()}>
          Ver agendamentos
        </Link>
        <Link
          href="/medic/me"
          className={buttonVariants({ variant: "outline" })}
        >
          Meu perfil
        </Link>
      </div>
    </main>
  )
}
