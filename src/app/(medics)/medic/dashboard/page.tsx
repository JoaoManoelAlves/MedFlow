import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export default async function MedicDashboard() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect("/signin")
  if (session.user.role === "PATIENT") redirect("/patient/dashboard")
  if (session.user.role !== "MEDIC") redirect("/")

  const doctor = await prisma.doctor.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  })

  if (!doctor) redirect("/medic/onboard")

  return (
    <h1>Medic Dashboard</h1>
  )
}
