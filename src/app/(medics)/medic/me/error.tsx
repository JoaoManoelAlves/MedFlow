"use client"

import Link from "next/link"

import { PageError } from "@/components/page-state"
import { Button, buttonVariants } from "@/components/ui/button"

export default function MedicMeError({ retry }: { retry: () => void }) {
  return (
    <main className="max-w-3xl space-y-8" lang="pt-BR">
      <h1 className="page-title">Meu perfil</h1>
      <PageError message="Não foi possível carregar seu perfil.">
        <Button type="button" onClick={retry}>
          Tentar novamente
        </Button>
        <Link
          href="/medic/dashboard"
          className={buttonVariants({ variant: "outline" })}
        >
          Voltar ao painel
        </Link>
      </PageError>
    </main>
  )
}
