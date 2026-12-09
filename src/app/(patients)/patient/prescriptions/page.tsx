import { FileText } from "lucide-react"
import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

const issuedDate = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "long",
  timeZone: "America/Sao_Paulo",
})

export default async function PatientPrescriptionsPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect("/signin")
  if (session.user.role !== "PATIENT") redirect("/medic/dashboard")

  const patient = await prisma.patient.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  })
  if (!patient) redirect("/patient/onboard")

  const prescriptions = await prisma.prescription.findMany({
    where: { encounter: { appointment: { patientId: patient.id } } },
    orderBy: [{ issuedAt: "desc" }, { id: "desc" }],
    select: {
      id: true,
      content: true,
      issuedAt: true,
      encounter: {
        select: {
          appointment: {
            select: {
              doctor: { select: { user: { select: { name: true } } } },
            },
          },
        },
      },
    },
  })

  return (
    <main className="min-w-0 space-y-8">
      <h1 className="page-title">Prescrições</h1>

      {prescriptions.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-6 text-center">
            <FileText className="size-7 text-primary" aria-hidden="true" />
            <h2 className="font-medium">Nenhuma prescrição disponível</h2>
            <p className="text-muted-foreground">
              As prescrições dos seus atendimentos aparecerão aqui.
            </p>
          </CardContent>
        </Card>
      ) : (
        <ul className="space-y-4" aria-label="Prescrições emitidas">
          {prescriptions.map(({ id, content, issuedAt, encounter }) => (
            <li key={id}>
              <Card>
                <CardHeader className="gap-1 border-b">
                  <h2 className="text-base font-semibold wrap-break-word">
                    {encounter.appointment.doctor.user.name}
                  </h2>
                  <p className="text-muted-foreground">
                    Emissão em{" "}
                    <time dateTime={issuedAt.toISOString()}>
                      {issuedDate.format(issuedAt)}
                    </time>
                  </p>
                </CardHeader>
                <CardContent>
                  <p className="wrap-break-word whitespace-pre-wrap">
                    {content}
                  </p>
                </CardContent>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
