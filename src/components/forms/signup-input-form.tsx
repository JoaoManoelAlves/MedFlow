"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import * as z from "zod"

import { Button } from "@/components/ui/button"
import Link from "next/link"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { authClient } from "@/lib/auth-client"
import { useRouter } from "next/navigation"

const formSchema = z.object({
  name: z
    .string()
    .min(2, "O nome deve ter pelo menos 2 caracteres.")
    .max(100, "O nome deve ter no máximo 100 caracteres."),
  email: z.email("Endereço de e-mail inválido."),
  password: z.string().min(6, "A senha deve ter pelo menos 6 caracteres."),
})

type FormData = z.infer<typeof formSchema>

export default function RegisterForm() {
  const router = useRouter()
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  })

  const { errors, isSubmitting, isSubmitSuccessful } = form.formState
  const pending = isSubmitting || isSubmitSuccessful

  async function onSubmit(data: FormData) {
    try {
      const { data: account, error } = await authClient.signUp.email({
        ...data,
        callbackURL: "/signin",
      })
      if (!account) {
        let message = "Não foi possível concluir o cadastro. Tente novamente."
        if (error?.code === "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL") {
          message = "Já existe uma conta com este e-mail."
        } else if (error?.status === 429) {
          message = "Muitas tentativas de cadastro. Aguarde e tente novamente."
        }
        form.setError("root", { message })
        return
      }

      router.push("/signin")
    } catch {
      form.setError("root", {
        message:
          "Não foi possível confirmar o cadastro. Se já tem uma conta, tente entrar.",
      })
    }
  }

  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <h1 className="page-title">Crie sua conta</h1>
        <p className="text-muted-foreground">
          Preencha os dados abaixo para começar.
        </p>
      </header>
      <div>
        <form
          id="form-register"
          method="post"
          onSubmit={form.handleSubmit(onSubmit)}
          aria-busy={pending}
        >
          <FieldGroup>
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="form-register-name">Nome</FieldLabel>
                  <Input
                    {...field}
                    id="form-register-name"
                    aria-describedby={
                      fieldState.invalid
                        ? "form-register-name-error"
                        : undefined
                    }
                    readOnly={pending}
                    aria-invalid={fieldState.invalid}
                    placeholder="Seu nome completo"
                    autoComplete="name"
                  />
                  {fieldState.invalid && (
                    <FieldError
                      id="form-register-name-error"
                      errors={[fieldState.error]}
                    />
                  )}
                </Field>
              )}
            />
            <Controller
              name="email"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="form-register-email">E-mail</FieldLabel>
                  <Input
                    {...field}
                    id="form-register-email"
                    aria-describedby={
                      fieldState.invalid
                        ? "form-register-email-error"
                        : undefined
                    }
                    type="email"
                    readOnly={pending}
                    aria-invalid={fieldState.invalid}
                    placeholder="nome@exemplo.com"
                    autoComplete="email"
                  />
                  {fieldState.invalid && (
                    <FieldError
                      id="form-register-email-error"
                      errors={[fieldState.error]}
                    />
                  )}
                </Field>
              )}
            />
            <Controller
              name="password"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="form-register-password">
                    Senha
                  </FieldLabel>
                  <Input
                    {...field}
                    id="form-register-password"
                    aria-describedby={
                      fieldState.invalid
                        ? "form-register-password-error"
                        : undefined
                    }
                    type="password"
                    readOnly={pending}
                    aria-invalid={fieldState.invalid}
                    placeholder="••••••••"
                    autoComplete="new-password"
                  />
                  {fieldState.invalid && (
                    <FieldError
                      id="form-register-password-error"
                      errors={[fieldState.error]}
                    />
                  )}
                </Field>
              )}
            />
            <FieldError>{errors.root?.message}</FieldError>
          </FieldGroup>
        </form>
        <Button
          type="submit"
          form="form-register"
          className="mt-6 w-full"
          disabled={pending}
        >
          {pending ? "Cadastrando…" : "Cadastrar"}
        </Button>
      </div>
      <p className="border-t pt-5 text-sm text-muted-foreground">
        Já tem uma conta?{" "}
        <Link
          href="/signin"
          className="rounded-sm font-semibold text-primary underline underline-offset-4"
        >
          Entrar
        </Link>
      </p>
    </div>
  )
}
