"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"

import { getActionSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

const appointmentIdSchema = z.string().trim().min(1).max(128)

export async function cancelAppointment(appointmentId: string) {
  const session = await getActionSession()
  if (!session) {
    return { error: "Não foi possível verificar sua sessão. Tente novamente." }
  }
  if (session?.user.role !== "PATIENT") {
    return {
      error: "Entre com uma conta de paciente para cancelar a consulta.",
    }
  }

  const parsed = appointmentIdSchema.safeParse(appointmentId)
  if (!parsed.success) {
    return { error: "Agendamento inválido." }
  }

  try {
    const { count } = await prisma.appointment.updateMany({
      where: {
        id: parsed.data,
        patient: { userId: session.user.id },
        status: "SCHEDULED",
        encounter: null,
      },
      data: { status: "CANCELED" },
    })
    if (count === 0) {
      return {
        error: "Este agendamento não está disponível para cancelamento.",
      }
    }
  } catch {
    return { error: "Não foi possível cancelar a consulta. Tente novamente." }
  }

  revalidatePath("/patient/appointments")
  revalidatePath("/patient/appointments/history")
  revalidatePath("/patient/dashboard")
  revalidatePath("/medic/dashboard")
  revalidatePath("/medic/appointments")
  revalidatePath("/medic/appointments/[appointmentId]", "page")
  redirect("/patient/appointments?canceled=1")
}
