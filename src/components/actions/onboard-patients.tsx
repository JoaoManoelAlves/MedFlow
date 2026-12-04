"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { getActionSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type OnboardingState = {
  error?: string;
  fieldErrors?: { cpf?: string; birthDate?: string };
};

/** Valida CPF pelos dois dígitos verificadores (rejeita 111.111.111-11 etc.). */
function isValidCpf(cpf: string) {
  if (/^(\d)\1{10}$/.test(cpf)) return false;
  const digit = (len: number) => {
    let sum = 0;
    for (let i = 0; i < len; i++) sum += Number(cpf[i]) * (len + 1 - i);
    const rest = (sum * 10) % 11;
    return rest === 10 ? 0 : rest;
  };
  return digit(9) === Number(cpf[9]) && digit(10) === Number(cpf[10]);
}

const schema = z.object({
  // Aceita com ou sem pontuação; salva só os dígitos.
  cpf: z
    .string()
    .transform((v) => v.replace(/\D/g, ""))
    .refine(isValidCpf, "CPF inválido"),
  // <input type="date"> envia "YYYY-MM-DD".
  birthDate: z.string().refine((v) => {
    const d = new Date(v);
    return !isNaN(d.getTime()) && d <= new Date() && d.getUTCFullYear() > 1900;
  }, "Data inválida"),
});

export async function createPatient(
  formData: FormData,
): Promise<OnboardingState> {
  // 1) O userId vem SEMPRE da sessão, nunca do formulário.
  const session = await getActionSession();
  if (session === undefined) {
    return { error: "Não foi possível verificar sua sessão. Tente novamente." };
  }
  if (!session) redirect("/signup");

  // 2) Validação no servidor (a do navegador pode ser burlada).
  const raw = {
    cpf: String(formData.get("cpf") ?? ""),
    birthDate: String(formData.get("birthDate") ?? ""),
  };
  const parsed = schema.safeParse(raw);

  if (!parsed.success) {
    const fieldErrors: NonNullable<OnboardingState["fieldErrors"]> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as "cpf" | "birthDate";
      fieldErrors[key] ??= issue.message;
    }
    return { fieldErrors };
  }

  // 3) Cria o perfil. O @unique do schema protege contra duplicidade.
  try {
    await prisma.patient.create({
      data: {
        userId: session.user.id,
        cpf: parsed.data.cpf,
        // "YYYY-MM-DD" vira meia-noite UTC, igual ao formatDate da página "me".
        birthDate: new Date(parsed.data.birthDate),
      },
    });
  } catch (error) {
    if (
      !(error instanceof Prisma.PrismaClientKnownRequestError) ||
      error.code !== "P2002"
    ) {
      return { error: "Não foi possível concluir o cadastro. Tente novamente." };
    }

    const patient = await prisma.patient
      .findUnique({ where: { userId: session.user.id }, select: { id: true } })
      .catch(() => undefined);

    if (patient === undefined) {
      return { error: "Não foi possível verificar seu cadastro. Tente novamente." };
    }
    if (!patient) {
      return { fieldErrors: { cpf: "Este CPF já está cadastrado." } };
    }
  }

  // redirect fica FORA do try/catch: ele funciona lançando uma exceção interna.
  redirect("/patient/me");
}
