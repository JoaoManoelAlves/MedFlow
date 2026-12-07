"use server"

import { revalidatePath } from "next/cache"
import { redirect, unstable_rethrow } from "next/navigation"
import { z } from "zod"

import { ENCOUNTER_TEXT_MAX_LENGTH } from "@/lib/encounter-fields"
import {
  pendingMedicAppointments,
  requireDoctor,
} from "@/lib/medic-appointments"
import { prisma } from "@/lib/prisma"

export type CompletionState = { error?: string; saved?: boolean }

const clinicalText = z.string().trim().min(1).max(ENCOUNTER_TEXT_MAX_LENGTH)
const completionSchema = z.object({
  appointmentId: z.string().min(1).max(128),
  notes: clinicalText,
  prescription: clinicalText,
})

export async function completeAppointment(
  appointmentId: string,
  _previousState: CompletionState,
  formData: FormData
): Promise<CompletionState> {
  let doctor
  try {
    doctor = await requireDoctor()
  } catch (error) {
    unstable_rethrow(error)
    return {
      error: "Não foi possível verificar seu perfil médico. Tente novamente.",
    }
  }
  const parsed = completionSchema.safeParse({
    appointmentId,
    notes: formData.get("notes"),
    prescription: formData.get("prescription"),
  })
  if (!parsed.success) {
    return {
      error:
        "Preencha as anotações e a receita dentro do limite de cada campo.",
    }
  }

  const { notes, prescription } = parsed.data
  try {
    const completed = await prisma.$transaction(async (tx) => {
      const now = new Date()
      const { count } = await tx.appointment.updateMany({
        where: {
          ...pendingMedicAppointments(doctor.id),
          id: parsed.data.appointmentId,
          scheduledAt: { lte: now },
        },
        data: { status: "COMPLETED" },
      })
      if (count === 0) return false

      await tx.encounter.create({
        data: {
          appointmentId: parsed.data.appointmentId,
          notes,
          completedAt: now,
          prescription: { create: { content: prescription, issuedAt: now } },
        },
        select: { id: true },
      })
      return true
    })

    if (!completed) {
      return { error: "Este agendamento não está disponível para atendimento." }
    }
  } catch {
    return { error: "Não foi possível salvar o atendimento. Tente novamente." }
  }

  try {
    revalidatePath("/medic/dashboard")
    revalidatePath("/medic/appointments")
    revalidatePath("/medic/appointments/history")
    revalidatePath("/patient/appointments")
    revalidatePath("/patient/appointments/history")
    revalidatePath("/patient/dashboard")
    revalidatePath("/patient/prescriptions")
  } catch (error) {
    unstable_rethrow(error)
    return { saved: true }
  }
  redirect("/medic/appointments?completed=1")
}
