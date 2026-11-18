"use server"

import { headers } from "next/headers"
import { auth } from "@/lib/auth"

export async function getUserRole() {
  const session = await auth.api.getSession({
    headers: await headers(),
  })

  if (!session) return null

  return session.user.role ?? null
}