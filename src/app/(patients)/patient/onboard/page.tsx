import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { OnboardingForm } from "@/components/forms/onboard-patient-form";

export default async function OnboardingPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/signin");

  // Quem já tem perfil não precisa estar aqui: manda para a área certa.
  const [patient, doctor] = await Promise.all([
    prisma.patient.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    }),
    prisma.doctor.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    }),
  ]);
  if (patient) redirect("/patient/me");
  if (doctor) redirect("/medic/me");

  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center p-6">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>Bem-vindo, {session.user.name}</CardTitle>
          <CardDescription>
            Complete seu cadastro para acessar suas consultas.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <OnboardingForm />
        </CardContent>
      </Card>
    </main>
  );
}