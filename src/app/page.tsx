import Link from "next/link"
import { ArrowRight } from "lucide-react"

import { AccessLayout } from "@/components/access-layout"
import { buttonVariants } from "@/components/ui/button"

export default function Page() {
  return (
    <AccessLayout>
      <div className="space-y-6">
        <div className="space-y-3">
          <h1 className="page-title">Acesse o MediFlow</h1>
          <p className="text-muted-foreground">
            Entre para acompanhar suas consultas ou crie uma conta para começar.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
          <Link href="/signin" className={buttonVariants()}>
            Entrar <ArrowRight aria-hidden="true" />
          </Link>
          <Link
            href="/signup"
            className={buttonVariants({ variant: "outline" })}
          >
            Criar conta
          </Link>
        </div>
        <p className="text-sm text-muted-foreground">
          Pressione{" "}
          <kbd className="rounded-sm border bg-muted px-1.5 text-foreground">
            D
          </kbd>{" "}
          para alternar o tema.
        </p>
      </div>
    </AccessLayout>
  )
}
