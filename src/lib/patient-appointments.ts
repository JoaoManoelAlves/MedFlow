import { prisma } from "@/lib/prisma"

export function getPendingPatientAppointments(patientId: string) {
  return prisma.appointment.findMany({
    where: { patientId, status: "SCHEDULED", encounter: null },
    orderBy: [{ scheduledAt: "asc" }, { id: "asc" }],
    select: {
      id: true,
      scheduledAt: true,
      doctor: { select: { user: { select: { name: true } } } },
    },
  })
}
