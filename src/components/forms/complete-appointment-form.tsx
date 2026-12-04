"use client"

import Link from "next/link"
import { unstable_rethrow } from "next/navigation"
import { useActionState, useState } from "react"

import {
  completeAppointment,
  type CompletionState,
} from "@/components/actions/complete-appointment"
import { Button, buttonVariants } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { ENCOUNTER_TEXT_MAX_LENGTH } from "@/lib/encounter-fields"

const textareaClassName =
  "min-h-32 resize-y rounded-md border border-input bg-background px-3 py-2 text-base focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50"

export function CompleteAppointmentForm({
  appointmentId,
}: {
  appointmentId: string
}) {
  const [notes, setNotes] = useState("")
  const [prescription, setPrescription] = useState("")
  const [state, formAction, pending] = useActionState<CompletionState, FormData>(
    async (previousState, formData) => {
      try {
        return await completeAppointment(appointmentId, previousState, formData)
      } catch (error) {
        unstable_rethrow(error)
        return {
          error:
            "Não foi possível confirmar o atendimento. Confira o histórico antes de tentar novamente.",
        }
      }
    },
    {}
  )

  if (state.saved) {
    return (
      <div className="space-y-4">
        <p role="status">
          Atendimento salvo. Não foi possível atualizar a lista de agendamentos.
        </p>
        <Link href="/medic/appointments" prefetch={false} className={buttonVariants()}>
          Voltar aos agendamentos
        </Link>
      </div>
    )
  }

  return (
    <form action={formAction} className="space-y-4" aria-busy={pending}>
      <fieldset disabled={pending} className="space-y-4">
        <Field>
          <FieldLabel htmlFor="notes">Anotações do atendimento</FieldLabel>
          <textarea
            id="notes"
            name="notes"
            className={textareaClassName}
            maxLength={ENCOUNTER_TEXT_MAX_LENGTH}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            required
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="prescription">Receita do paciente</FieldLabel>
          <textarea
            id="prescription"
            name="prescription"
            className={textareaClassName}
            maxLength={ENCOUNTER_TEXT_MAX_LENGTH}
            value={prescription}
            onChange={(event) => setPrescription(event.target.value)}
            required
          />
        </Field>
        <Button type="submit" className="w-full sm:w-auto">
          {pending ? "Salvando atendimento…" : "Concluir atendimento"}
        </Button>
      </fieldset>
      {!pending && <FieldError>{state.error}</FieldError>}
    </form>
  )
}
