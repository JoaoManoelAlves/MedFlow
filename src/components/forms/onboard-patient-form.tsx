"use client";

import { useActionState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createPatient, type OnboardingState } from "@/components/actions/onboard-patients";

export function OnboardingForm() {
  // state = retorno da action; formAction = o que vai no <form action>;
  // pending = true enquanto o servidor processa (usado para travar o botão).
  const [state, formAction, pending] = useActionState<OnboardingState, FormData>(
    createPatient,
    {},
  );

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="cpf">CPF</Label>
        <Input
          id="cpf"
          name="cpf"
          inputMode="numeric"
          placeholder="000.000.000-00"
          defaultValue={state.values?.cpf}
          required
        />
        {state.fieldErrors?.cpf && (
          <p className="text-sm text-destructive">{state.fieldErrors.cpf}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="birthDate">Data de nascimento</Label>
        <Input
          id="birthDate"
          name="birthDate"
          type="date"
          defaultValue={state.values?.birthDate}
          required
        />
        {state.fieldErrors?.birthDate && (
          <p className="text-sm text-destructive">
            {state.fieldErrors.birthDate}
          </p>
        )}
      </div>

      {state.error && <p className="text-sm text-destructive">{state.error}</p>}

      <Button type="submit" className="w-full" disabled={pending}>
        {pending ? "Salvando..." : "Concluir cadastro"}
      </Button>
    </form>
  );
}