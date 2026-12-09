import type { ReactNode } from "react"
import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { AccountNavigation } from "@/components/sidebar/account-navigation"
import { auth } from "@/lib/auth"

export default async function PatientsLayout({
  children,
}: {
  children: ReactNode
}) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect("/signin")
  if (session.user.role !== "PATIENT") redirect("/medic/dashboard")

  return <AccountNavigation area="patient">{children}</AccountNavigation>
}
