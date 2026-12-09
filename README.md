# MedFlow — Sistema de Agendamento de Consultas Médicas

O MedFlow é uma aplicação web em desenvolvimento que reúne agendamentos, atendimentos e receitas médicas. Pacientes podem marcar consultas, acompanhar seus agendamentos e consultar as próprias receitas. Médicos completam o perfil com o CRM, acompanham as consultas agendadas e registram o atendimento e a receita correspondente. O CRM é informado no cadastro do perfil médico, sem consulta ao conselho profissional.

## Tecnologias usadas

| Tecnologia | Uso no projeto |
| --- | --- |
| Next.js (App Router), React e TypeScript | Páginas, navegação e operações no servidor |
| Better Auth | Cadastro, login com e-mail e senha e gerenciamento de sessões |
| Prisma e PostgreSQL | Modelagem e armazenamento dos dados |
| Tailwind CSS e shadcn/ui | Estilos e componentes da interface |
| React Hook Form e Zod | Formulários e validação de entradas |
| Bun | Instalação de dependências e execução de comandos |
| Docker Compose | Opção para executar a aplicação e o banco em contêineres |

## Como executar na sua máquina

### Com Node.js, Bun e PostgreSQL

1. Na raiz do projeto, instale as dependências com o Bun. Use Node.js 26, a versão adotada no Dockerfile.

   ```sh
   bun install
   ```

2. Com o PostgreSQL em execução, crie um banco vazio para desenvolvimento. Copie `.env.example` para `.env`. No PowerShell, use `Copy-Item .env.example .env`. No macOS ou Linux, use `cp .env.example .env`. Configure as variáveis abaixo.

   | Variável | Valor |
   | --- | --- |
   | `DATABASE_URL` | URL do banco local, no formato `postgresql://USUARIO:SENHA@localhost:5432/BANCO?schema=public` |
   | `BETTER_AUTH_SECRET` | Acesse o site do Better Auth e gere sua chave |
   | `BETTER_AUTH_URL` | `http://localhost:3000` |

3. Aplique o schema ao banco local vazio, gere o cliente Prisma e inicie a aplicação.

   ```sh
   bun run prisma db push 
   bun run prisma generate 
   bun run dev
   ```

   O `db push` prepara o banco local a partir de `prisma/schema.prisma`. As migrações atuais contêm definições repetidas de tabelas e precisam de revisão antes de serem aplicadas em sequência.

### Com Docker Compose

Com o Docker em execução e o Compose 2.22 ou superior, copie `.env.example` para `.env` e configure `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` e `BETTER_AUTH_SECRET`. Use `http://localhost:3000` em `BETTER_AUTH_URL` e acesse a aplicação por esse endereço.

```sh
docker compose up -d
```

A imagem instala as dependências e gera o cliente Prisma durante a construção. Na inicialização, a aplicação espera o PostgreSQL responder, monta sua `DATABASE_URL` a partir de `POSTGRES_*` e aplica o schema com `prisma db push`. O PostgreSQL usa essas variáveis para criar o banco e o usuário ao inicializar um volume vazio. Para reutilizar o volume existente, use as credenciais desse banco.

Para trabalhar com recarga automática, use `docker compose up --build --watch`. O Compose sincroniza as alterações em `src` e reconstrói a imagem ao detectar alterações nas dependências, no schema Prisma ou na configuração de build.

Em qualquer opção, acesse [a página de cadastro](http://localhost:3000/signup) ou [a página de login](http://localhost:3000/signin). Para testar um agendamento, complete primeiro um perfil médico e depois crie a consulta na área do paciente. Use dados fictícios no ambiente de desenvolvimento.

## Identidade visual

A interface usa o tema claro por padrão. O atalho **D** alterna entre os temas.
A paleta, a tipografia, os espaçamentos e os raios compartilhados ficam em `src/app/globals.css`.
O Next.js carrega Inter e Playfair Display Italic dos arquivos locais em
`src/app/fonts/`, que inclui as licenças OFL.

## Estrutura de pastas

```text
MedFlow/
├── prisma/
│   ├── migrations/                 # Histórico de migrações
│   └── schema.prisma               # Modelos e relações do banco
├── prisma7.config.ts               # Configuração da CLI do Prisma
└── src/
    ├── app/                        # Rotas, layouts e estilos globais
    │   ├── page.tsx                # Página inicial (/)
    │   ├── (auth)/
    │   │   ├── signin/page.tsx     # Login
    │   │   └── signup/page.tsx     # Cadastro de conta
    │   ├── (patients)/patient/
    │   │   ├── dashboard/page.tsx  # Resumo, calendário e agenda de consultas pendentes
    │   │   ├── onboard/page.tsx    # Complemento do cadastro
    │   │   ├── me/page.tsx         # Perfil do paciente
    │   │   ├── appointments/
    │   │   │   ├── page.tsx        # Criação, consulta e cancelamento de agendamentos
    │   │   │   └── history/page.tsx # Histórico de consultas concluídas ou canceladas
    │   │   └── prescriptions/page.tsx # Receitas do paciente
    │   ├── (medics)/medic/
    │   │   ├── dashboard/page.tsx  # Resumo, calendário e agenda do médico
    │   │   ├── onboard/page.tsx    # Cadastro do CRM
    │   │   ├── me/page.tsx         # Perfil médico
    │   │   └── appointments/
    │   │       ├── page.tsx        # Consultas agendadas
    │   │       ├── [appointmentId]/page.tsx # Prontuário, atendimento e receita
    │   │       └── history/page.tsx # Histórico de consultas concluídas
    │   └── api/auth/[...all]/route.ts # Rotas da API do Better Auth
    ├── components/
    │   ├── actions/                # Operações executadas no servidor
    │   ├── forms/                  # Formulários da aplicação
    │   ├── sidebar/                # Navegação das áreas autenticadas
    │   └── ui/                     # Componentes reutilizáveis de interface
    ├── generated/prisma/           # Cliente criado pelo comando prisma generate
    ├── hooks/                      # Hooks React reutilizáveis
    ├── lib/                        # Configurações de autenticação, banco e utilitários
    └── proxy.ts                    # Proxy do Next.js com verificação de sessão
```

As pastas entre parênteses são grupos de rotas do Next.js. Seus nomes ficam apenas na estrutura de arquivos. Por exemplo, `(patients)/patient/appointments/page.tsx` corresponde a `/patient/appointments`.
