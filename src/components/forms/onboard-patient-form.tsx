"use client"

import { unstable_rethrow } from "next/navigation"
import { useForm } from "react-hook-form"

import { createPatient } from "@/components/actions/onboard-patients"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

type OnboardingFields = { cpf: string; birthDate: string }

export function OnboardingForm() {
  const form = useForm<OnboardingFields>({
    defaultValues: { cpf: "", birthDate: "" },
  })
  const { errors, isSubmitting } = form.formState

  async function onSubmit({ cpf, birthDate }: OnboardingFields) {
    const formData = new FormData()
    formData.set("cpf", cpf)
    formData.set("birthDate", birthDate)

    try {
      const result = await createPatient(formData)
      if (result.fieldErrors?.cpf) {
        form.setError("cpf", { message: result.fieldErrors.cpf })
      }
      if (result.fieldErrors?.birthDate) {
        form.setError("birthDate", { message: result.fieldErrors.birthDate })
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
      <div className="space-y-2">
        <Label htmlFor="cpf">CPF</Label>
        <Input
          id="cpf"
          {...form.register("cpf")}
          readOnly={isSubmitting}
          inputMode="numeric"
          placeholder="000.000.000-00"
          aria-invalid={Boolean(errors.cpf)}
          aria-describedby={errors.cpf ? "cpf-error" : undefined}
          required
        />
        {errors.cpf && (
          <p id="cpf-error" role="alert" className="text-sm text-destructive">
            {errors.cpf.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="birthDate">Data de nascimento</Label>
        <Input
          id="birthDate"
          {...form.register("birthDate")}
          readOnly={isSubmitting}
          type="date"
          aria-invalid={Boolean(errors.birthDate)}
          aria-describedby={errors.birthDate ? "birth-date-error" : undefined}
          required
        />
        {errors.birthDate && (
          <p
            id="birth-date-error"
            role="alert"
            className="text-sm text-destructive"
          >
            {errors.birthDate.message}
          </p>
        )}
      </div>

      {errors.root?.message && (
        <p role="alert" className="text-sm text-destructive">
          {errors.root.message}
        </p>
      )}

      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Salvando..." : "Concluir cadastro"}
      </Button>
    </form>
  )
}
