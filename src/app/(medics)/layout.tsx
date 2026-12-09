import type { ReactNode } from "react"

import { AccountNavigation } from "@/components/sidebar/account-navigation"
import { requireMedicSession } from "@/lib/medic-auth"

export default async function MedicsLayout({
  children,
}: {
  children: ReactNode
}) {
  await requireMedicSession()

  return <AccountNavigation area="medic">{children}</AccountNavigation>
}
