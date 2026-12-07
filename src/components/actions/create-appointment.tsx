"use server"

import { revalidatePath } from "next/cache"
import { unstable_rethrow } from "next/navigation"
import { z } from "zod"

import { getActionSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export type AppointmentState = {
  error?: string
  success?: boolean
  warning?: string
}

const appointmentSchema = z.object({
  doctorId: z.string().trim().min(1),
  scheduledAt: z.iso.datetime(),
})

export async function createAppointment(
  formData: FormData
): Promise<AppointmentState> {
  const session = await getActionSession()
  if (session === undefined) {
    return { error: "Não foi possível verificar sua sessão. Tente novamente." }
  }
  if (session?.user.role !== "PATIENT") {
    return { error: "Entre com uma conta de paciente para agendar." }
  }

  const parsed = appointmentSchema.safeParse({
    doctorId: formData.get("doctorId"),
    scheduledAt: formData.get("scheduledAt"),
  })
  if (!parsed.success) {
    return { error: "Selecione um médico e informe uma data e hora válidas." }
  }

  const scheduledAt = new Date(parsed.data.scheduledAt)
  if (!Number.isFinite(scheduledAt.getTime()) || scheduledAt <= new Date()) {
    return { error: "Escolha uma data e hora futuras." }
  }

  try {
    await prisma.appointment.create({
      data: {
        patient: { connect: { userId: session.user.id } },
        doctor: {
          connect: { id: parsed.data.doctorId, user: { role: "MEDIC" } },
        },
        scheduledAt,
      },
      select: { id: true },
    })
  } catch (error) {
    if (
      error instanceof Error &&
      "code" in error &&
      (error.code === "P2025" || error.code === "P2018")
    ) {
      return {
        error:
          "Verifique se seu perfil está completo e se o médico ainda está cadastrado.",
      }
    }
    return { error: "Não foi possível agendar a consulta. Tente novamente." }
  }

  try {
    revalidatePath("/patient/appointments")
    revalidatePath("/patient/dashboard")
    revalidatePath("/medic/dashboard")
  } catch (error) {
    unstable_rethrow(error)
    return {
      success: true,
      warning:
        "Não foi possível atualizar a lista. Recarregue a página para ver a consulta.",
    }
  }
  return { success: true }
}
