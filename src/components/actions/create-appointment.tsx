"use server"

import { revalidatePath } from "next/cache"
import { headers } from "next/headers"
import { z } from "zod"

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export type AppointmentState = {
  error?: string
  success?: boolean
}

const appointmentSchema = z.object({
  doctorId: z.string().trim().min(1),
  scheduledAt: z.iso.datetime(),
})

export async function createAppointment(
  formData: FormData
): Promise<AppointmentState> {
  const session = await auth.api.getSession({ headers: await headers() })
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

  revalidatePath("/patient/appointments")
  return { success: true }
}
