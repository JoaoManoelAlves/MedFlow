"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import * as z from "zod"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { authClient } from "@/lib/auth-client"
import { getUserRole } from "@/components/actions/get-user-role"
import { useRouter } from "next/navigation"

const formSchema = z.object({
  email: z.email("Endereço de e-mail inválido."),
  password: z
    .string()
    .min(6, "A senha deve ter pelo menos 6 caracteres."),
})

type FormData = z.infer<typeof formSchema>

export default function LoginForm() {
  const router = useRouter()
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  })

  const { errors, isSubmitting, isSubmitSuccessful } = form.formState
  const pending = isSubmitting || isSubmitSuccessful

  async function onSubmit(data: FormData) {
    try {
      const { data: signIn, error } = await authClient.signIn.email(data)
      if (!signIn) {
        let message = "Não foi possível entrar. Tente novamente."
        if (error?.code === "INVALID_EMAIL_OR_PASSWORD") {
          message = "E-mail ou senha incorretos."
        } else if (error?.status === 429) {
          message = "Muitas tentativas de login. Aguarde e tente novamente."
        }
        form.setError("root", { message })
        return
      }
    } catch {
      form.setError("root", { message: "Não foi possível entrar. Tente novamente." })
      return
    }

    try {
      const { role, error } = await getUserRole()
      if (error) {
        form.setError("root", { message: error })
        return
      }
      router.push(role === "MEDIC" ? "/medic/dashboard" : "/patient/dashboard")
    } catch {
      form.setError("root", {
        message:
          "O login foi aceito, mas não foi possível consultar seu perfil. Recarregue a página para continuar.",
      })
    }
  }

  return (
    <Card className="w-full sm:max-w-md">
      <CardHeader>
        <CardTitle>Entrar</CardTitle>
        <CardDescription>Entre com sua conta</CardDescription>
      </CardHeader>
      <CardContent>
        <form
          id="form-login"
          method="post"
          onSubmit={form.handleSubmit(onSubmit)}
          aria-busy={pending}
        >
          <FieldGroup>
            <Controller
              name="email"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="form-login-email">E-mail</FieldLabel>
                  <Input
                    {...field}
                    id="form-login-email"
                    type="email"
                    readOnly={pending}
                    aria-invalid={fieldState.invalid}
                    placeholder="joao.silva@exemplo.com"
                    autoComplete="email"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              name="password"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="form-login-password">Senha</FieldLabel>
                  <Input
                    {...field}
                    id="form-login-password"
                    type="password"
                    readOnly={pending}
                    aria-invalid={fieldState.invalid}
                    placeholder="••••••••"
                    autoComplete="current-password"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <FieldError>{errors.root?.message}</FieldError>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter>
        <Field orientation="horizontal">
          <Button type="submit" form="form-login" disabled={pending}>
            {pending ? "Entrando…" : "Entrar"}
          </Button>
        </Field>
      </CardFooter>
    </Card>
  )
}
