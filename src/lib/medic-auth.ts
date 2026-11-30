import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { auth } from "@/lib/auth"

export async function requireMedicSession() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect("/signin")
  if (session.user.role === "PATIENT") redirect("/patient/dashboard")
  if (session.user.role !== "MEDIC") redirect("/")

  return session
}
