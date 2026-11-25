import type { ReactNode } from "react"
import { cookies, headers } from "next/headers"
import { redirect } from "next/navigation"

import { PatientNavigation } from "@/components/sidebar/patient-sidebar"
import { auth } from "@/lib/auth"

export default async function PatientsLayout({
  children,
}: {
  children: ReactNode
}) {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session) redirect("/signin")
  if (session.user.role !== "PATIENT") redirect("/medic/dashboard")

  const sidebarState = (await cookies()).get("sidebar_state")?.value

  return (
    <PatientNavigation defaultOpen={sidebarState !== "false"}>
      {children}
    </PatientNavigation>
  )
}
