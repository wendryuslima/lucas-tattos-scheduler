This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3001](http://localhost:3001) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Visão geral

### Atualização ao vivo

O painel recebe avisos do Ably e invalida as queries `bookings` (todos os
períodos) e `overview`. As queries em uso são buscadas novamente; períodos
inativos ficam marcados como desatualizados. Foi removida a consulta a cada
5 segundos. O resumo também utiliza React Query.

Configure `ABLY_API_KEY` no servidor deste projeto e no cadastro usando a mesma
aplicação Ably e o canal `studio:bookings`. O endpoint `POST /api/realtime/token`
exige sessão e só concede permissão de assinatura; não aceita permissões ou
identidade enviados pelo navegador. Veja o [guia completo](../README.md#atualização-do-admin-em-tempo-real-vercel).

O cabeçalho mostra a conexão e oferece **Atualizar**. Reconexão e retorno à aba
recuperam o estado atual. Sem chave, não é iniciada uma conexão de eventos, e
as consultas continuam disponíveis sob demanda.

### Dados dos agendamentos manuais

A lista, o calendário e a agenda de hoje exibem o nome e telefone do cliente,
serviço e valor com moeda (real ou euro). Os dados informados no agendamento têm
prioridade sobre os vínculos legados de usuário e serviço.
Registros sem preço mostram "Valor não informado".

Aplique `20261213120000_manual_booking_details` usando `npx prisma migrate deploy`
na raiz antes de executar este admin atualizado. A criação ocorre no formulário
da aplicação principal; novos registros usam data e hora livres, sem duração presumida.

### Consultas

A página inicial consulta `GET /api/overview`, protegido pela sessão do Admin.
O projeto representa um único estúdio, sem campo de tenant. As consultas reutilizam
o pool PostgreSQL existente e usam o fuso `Europe/Madrid` (Barcelona), com início
inclusivo e fim exclusivo. Os limites de cada dia e mês consideram o horário de
verão; os dados continuam armazenados em UTC.

- Agendamentos do mês: contagem por `Booking.date`, incluindo todos os status.
- Atendimentos concluídos: contagem de `COMPLETED` por `Booking.completedAt`.
- Agenda de hoje: horários de `Booking.date`, ordenados por data e identificador.

Antes de disponibilizar a página, aplique as migrações pelo fluxo do projeto
(`npx prisma migrate deploy` na raiz). A migração
`20261210120000_add_booking_completion_date` adiciona o campo e os índices.
Um trigger registra a data quando o atendimento entra em `COMPLETED`, preserva
essa data em outras edições e a limpa quando o atendimento sai desse status.
Uma data efetiva informada explicitamente é preservada.

Atendimentos já concluídos antes da migração permanecem sem data. Eles não entram
na contagem mensal, e a interface sinaliza essa limitação. Não há preenchimento
automático usando `date` ou `updatedAt`.

Validação: `bun test tests` no Admin e `npm run test:db` na raiz. Os testes de
banco exigem Docker ativo e criam PostgreSQL descartável, sem acessar o banco
configurado na aplicação.
