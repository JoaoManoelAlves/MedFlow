import Link from "next/link"

import { AccessLayout } from "@/components/access-layout"
import { buttonVariants } from "@/components/ui/button"

export default function NotFound() {
  return (
    <AccessLayout>
      <div className="space-y-6">
        <div className="space-y-3">
          <h1 className="page-title">Página não encontrada</h1>
          <p className="text-muted-foreground">
            Confira o endereço ou volte ao início do MediFlow.
          </p>
        </div>
        <Link href="/" className={buttonVariants()}>
          Voltar ao início
        </Link>
      </div>
    </AccessLayout>
  )
}
