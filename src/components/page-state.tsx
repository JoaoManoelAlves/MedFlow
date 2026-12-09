import type { ReactNode } from "react"
import { CircleAlert } from "lucide-react"

import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export function PageError({
  children,
  message,
}: {
  children: ReactNode
  message: string
}) {
  return (
    <Card className="max-w-2xl">
      <CardHeader>
        <p
          role="alert"
          className="flex items-start gap-3 rounded-lg bg-danger p-4 font-medium text-danger-foreground"
        >
          <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          {message}
        </p>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-2">{children}</CardContent>
    </Card>
  )
}

export function PageLoading({
  message,
  layout,
}: {
  message: string
  layout?: "dashboard" | "profile"
}) {
  return (
    <div className={layout === "profile" ? "max-w-3xl space-y-8" : "space-y-8"}>
      <p role="status" className="sr-only">
        {message}
      </p>
      <div aria-hidden="true" className="space-y-6">
        <Skeleton className="h-10 w-56 max-w-full" />
        {layout === "dashboard" && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Skeleton className="h-32 w-full rounded-card" />
            <Skeleton className="h-32 w-full rounded-card" />
          </div>
        )}
        <div
          className={
            layout === "dashboard"
              ? "grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(17rem,1fr)]"
              : "grid gap-4"
          }
        >
          <Skeleton className="h-48 w-full rounded-card" />
          <Skeleton className="h-48 w-full rounded-card" />
        </div>
      </div>
    </div>
  )
}
