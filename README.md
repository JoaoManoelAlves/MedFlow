# Next.js template

This is a Next.js template with shadcn/ui.

## Adding components

To add components to your app, run the following command:

```bash
npx shadcn@latest add button
```

This will place the ui components in the `components` directory.

## Using components

To use the components in your app, import them as follows:

```tsx
import { Button } from "@/components/ui/button";
```

## Atendimento médico

No painel médico, **Ver agendamentos** abre `/medic/appointments`. O médico
visualiza seus agendamentos pendentes e pode abrir o prontuário do agendamento a
partir do horário marcado. Os horários são exibidos no fuso de Brasília.

Em `/medic/appointments/[appointmentId]`, o prontuário exibe a identificação do
paciente e do médico e solicita as anotações e a receita. Ao concluir o
atendimento, o servidor verifica a sessão, o vínculo com o médico e a
disponibilidade do agendamento. A gravação do `Encounter`, da `Prescription` e
do status `COMPLETED` ocorre em uma única transação. A receita fica disponível
na seção **Prescrições** do paciente.
