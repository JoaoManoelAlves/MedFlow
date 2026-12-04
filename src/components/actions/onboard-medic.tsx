"use server"

import { redirect } from "next/navigation"
import { z } from "zod"

import { Prisma } from "@/generated/prisma/client"
import { getActionSession } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

type OnboardMedicResult = {
  crmError?: string
  error?: string
}

const crmSchema = z.string().trim().min(1)

export async function createDoctor(
  formData: FormData
): Promise<OnboardMedicResult> {
  const session = await getActionSession()
  if (session === undefined) {
    return { error: "Não foi possível verificar sua sessão. Tente novamente." }
  }
  if (!session) redirect("/signin")
  if (session.user.role !== "MEDIC") {
    return { error: "Entre com uma conta médica para concluir o cadastro." }
  }

  const crm = crmSchema.safeParse(formData.get("crm"))
  if (!crm.success) return { crmError: "Informe seu CRM." }

  const userId = session.user.id

  try {
    await prisma.doctor.create({
      data: {
        crm: crm.data,
        user: { connect: { id: userId, role: "MEDIC" } },
      },
      select: { id: true },
    })
  } catch (error) {
    if (
      !(error instanceof Prisma.PrismaClientKnownRequestError) ||
      error.code !== "P2002"
    ) {
      return { error: "Não foi possível salvar o perfil. Tente novamente." }
    }

    // Uma tentativa concorrente pode já ter criado o perfil da mesma conta.
    const doctor = await prisma.doctor
      .findUnique({ where: { userId }, select: { id: true } })
      .catch(() => undefined)

    if (doctor === undefined) {
      return { error: "Não foi possível salvar o perfil. Tente novamente." }
    }
    if (!doctor) {
      return { crmError: "Já existe um perfil cadastrado com este CRM." }
    }
  }

  redirect("/medic/dashboard")
}
