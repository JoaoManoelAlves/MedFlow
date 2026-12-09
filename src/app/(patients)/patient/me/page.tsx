import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

/**
 * Formata datas no padrão brasileiro.
 * timeZone "UTC" evita que birthDate (salva à meia-noite UTC)
 * apareça com um dia a menos por causa do fuso.
 */
const formatDate = (date: Date) =>
  new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" }).format(date)

/** Mostra o CPF no formato 000.000.000-00 (ou "Não informado"). */
const formatCpf = (cpf: string | null) =>
  cpf
    ? cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4")
    : "Não informado"

export default async function PatientMePage() {
  // 1) SESSÃO: lê o cookie da requisição e valida com o Better Auth.
  //    Em Next 16, headers() é assíncrono, por isso o await.
  const session = await auth.api.getSession({ headers: await headers() })

  // Defesa em profundidade: o proxy.ts já redireciona, mas nunca
  // confie só nele para proteger dados.
  if (!session) redirect("/signup")

  // 2) DADOS: busca o Patient do usuário logado.
  //    O filtro por userId garante que ele só veja os PRÓPRIOS dados.
  //    O include traz o User (nome/email) e conta as consultas sem carregá-las.
  const patient = await prisma.patient.findUnique({
    where: { userId: session.user.id },
    include: {
      user: { select: { name: true, email: true, image: true } },
      _count: { select: { appointments: true } },
    },
  })

  if (!patient) redirect("/patient/onboard")

  // 4) UI: dados em lista simples dentro de dois cards.
  return (
    <main className="max-w-3xl space-y-8">
      <header>
        <h1 className="page-title">Meu perfil</h1>
        <p className="text-sm text-muted-foreground">
          Seus dados cadastrados no sistema.
        </p>
      </header>

      {/* Dados da conta (vêm da tabela User, gerenciada pelo Better Auth) */}
      <Card>
        <CardHeader>
          <CardTitle>Conta</CardTitle>
          <CardDescription>Informações de acesso.</CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 sm:grid-cols-2">
            <Field label="Nome" value={patient.user.name} />
            <Field label="E-mail" value={patient.user.email} />
          </dl>
        </CardContent>
      </Card>

      {/* Dados clínicos/pessoais (vêm da tabela Patient) */}
      <Card>
        <CardHeader>
          <CardTitle>Dados do paciente</CardTitle>
          <CardDescription>Informações usadas nas consultas.</CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="grid gap-4 sm:grid-cols-2">
            <Field label="CPF" value={formatCpf(patient.cpf)} />
            <Field
              label="Nascimento"
              value={
                patient.birthDate
                  ? formatDate(patient.birthDate)
                  : "Não informado"
              }
            />
            <Field label="Cadastro em" value={formatDate(patient.createdAt)} />
            <Field
              label="Consultas"
              value={
                <Badge variant="secondary">{patient._count.appointments}</Badge>
              }
            />
          </dl>
        </CardContent>
      </Card>
    </main>
  )
}

/** Linha "rótulo: valor". Evita repetir markup de <dt>/<dd>. */
function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="min-w-0 space-y-1">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="font-medium wrap-anywhere">{value}</dd>
    </div>
  )
}
