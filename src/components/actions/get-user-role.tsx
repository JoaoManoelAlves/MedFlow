"use server"

import { getActionSession } from "@/lib/auth"

export async function getUserRole() {
  const session = await getActionSession()

  if (session === undefined) {
    return { error: "Não foi possível consultar seu perfil. Recarregue a página para continuar." }
  }
  if (!session) {
    return { error: "Não foi possível confirmar sua sessão. Tente entrar novamente." }
  }
  return { role: session.user.role ?? null }
}
