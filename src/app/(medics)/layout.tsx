import type { ReactNode } from "react"
import { cookies } from "next/headers"

import { AccountNavigation } from "@/components/sidebar/account-navigation"
import { requireMedicSession } from "@/lib/medic-auth"

export default async function MedicsLayout({
  children,
}: {
  children: ReactNode
}) {
  await requireMedicSession()

  const sidebarState = (await cookies()).get("sidebar_state")?.value

  return (
    <AccountNavigation area="medic" defaultOpen={sidebarState !== "false"}>
      {children}
    </AccountNavigation>
  )
}
