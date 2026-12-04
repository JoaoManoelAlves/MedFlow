"use client"

import { unstable_rethrow } from "next/navigation"
import { useForm } from "react-hook-form"

import { createDoctor } from "@/components/actions/onboard-medic"
import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export function OnboardMedicForm() {
  const form = useForm<{ crm: string }>({ defaultValues: { crm: "" } })
  const { errors, isSubmitting } = form.formState

  async function onSubmit({ crm }: { crm: string }) {
    const formData = new FormData()
    formData.set("crm", crm)

    try {
      const result = await createDoctor(formData)
      if (result.crmError) {
        form.setError("crm", { message: result.crmError }, { shouldFocus: true })
      }
      if (result.error) {
        form.setError("root", { message: result.error })
      }
    } catch (error) {
      unstable_rethrow(error)
      form.setError("root", {
        message: "Não foi possível confirmar o cadastro do perfil. Tente novamente.",
      })
    }
  }

  return (
    <form
      method="post"
      onSubmit={form.handleSubmit(onSubmit)}
      className="space-y-4"
      aria-busy={isSubmitting}
    >
      <Field data-invalid={Boolean(errors.crm)} className="gap-2">
        <FieldLabel htmlFor="medic-crm">CRM</FieldLabel>
        <Input
          {...form.register("crm")}
          readOnly={isSubmitting}
          id="medic-crm"
          required
          spellCheck={false}
          aria-invalid={Boolean(errors.crm)}
          aria-describedby={errors.crm ? "medic-crm-error" : undefined}
        />
        <FieldError id="medic-crm-error">{errors.crm?.message}</FieldError>
      </Field>

      <FieldError>{errors.root?.message}</FieldError>

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Salvando..." : "Concluir cadastro"}
      </Button>
    </form>
  )
}
