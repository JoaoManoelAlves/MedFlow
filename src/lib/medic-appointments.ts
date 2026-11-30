import { redirect } from "next/navigation"

import type { Prisma } from "@/generated/prisma/client"
import { requireMedicSession } from "@/lib/medic-auth"
import { prisma } from "@/lib/prisma"

export async function requireDoctor() {
  const session = await requireMedicSession()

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
