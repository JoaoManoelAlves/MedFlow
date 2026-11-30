"use client"

import Link from "next/link"

import { Button, buttonVariants } from "@/components/ui/button"

export default function MedicMeError({ retry }: { retry: () => void }) {
  return (
    <main className="w-full max-w-2xl space-y-4 self-start py-4" lang="pt-BR">
      <h1 className="text-2xl font-semibold">Meu perfil</h1>
      <p role="alert">Não foi possível carregar seu perfil.</p>
      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={retry}>
          Tentar novamente
        </Button>
        <Link
          href="/medic/dashboard"
          className={buttonVariants({ variant: "outline" })}
        >
          Voltar ao painel
        </Link>
      </div>
    </main>
  )
}
