"use client"

import { unstable_rethrow } from "next/navigation"
import { useState, useTransition } from "react"

import { cancelAppointment } from "@/components/actions/cancel-appointment"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"

export function CancelAppointmentDialog({
  appointmentId,
  doctorName,
  scheduledAtLabel,
}: {
  appointmentId: string
  doctorName: string
  scheduledAtLabel: string
}) {
  const [error, setError] = useState<string>()
  const [pending, startTransition] = useTransition()

  function confirmCancellation() {
    setError(undefined)
    startTransition(async () => {
      try {
        const result = await cancelAppointment(appointmentId)
        setError(result.error)
      } catch (error) {
        unstable_rethrow(error)
        setError(
          "Não foi possível confirmar o cancelamento. Confira o histórico."
        )
      }
    })
  }

  return (
    <AlertDialog
      onOpenChange={(open, event) => {
        if (pending) event.cancel()
        if (open) setError(undefined)
      }}
    >
      <AlertDialogTrigger
        render={<Button variant="destructive" size="sm" className="mt-2" />}
      >
        Cancelar agendamento
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Cancelar agendamento?</AlertDialogTitle>
          <AlertDialogDescription>
            Deseja cancelar a consulta com {doctorName} marcada para{" "}
            {scheduledAtLabel}?
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>
            Manter consulta
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={pending}
            onClick={confirmCancellation}
          >
            {pending ? "Cancelando…" : "Confirmar cancelamento"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
