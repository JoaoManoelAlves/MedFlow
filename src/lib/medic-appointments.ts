import { headers } from "next/headers"
import { redirect } from "next/navigation"

import type { Prisma } from "@/generated/prisma/client"
import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function requireDoctor() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect("/signin")
  if (session.user.role === "PATIENT") redirect("/patient/dashboard")
  if (session.user.role !== "MEDIC") redirect("/")

  const doctor = await prisma.doctor.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  })
  if (!doctor) redirect("/medic/onboard")

  return doctor
}

export function pendingMedicAppointments(doctorId: string) {
  return {
    doctorId,
    status: "SCHEDULED",
    encounter: null,
  } satisfies Prisma.AppointmentWhereInput
}
