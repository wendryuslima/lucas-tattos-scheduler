# Lucas Tattoo Scheduler

## Atualização do admin em tempo real (Vercel)

O cadastro publica um aviso `changed` no canal `studio:bookings` do Ably **depois**
de salvar ou cancelar o agendamento no Neon. O aviso não contém dados do cliente.
O navegador do admin recebe esse aviso e invalida as queries de agendamentos e
resumo, atualizando lista, calendário, indicadores e agenda de hoje.
Não há consultas periódicas de agendamentos nem uma conexão `LISTEN` com o Neon.

### Configuração

1. Crie uma aplicação no [Ably](https://ably.com/) (há um plano gratuito).
2. Em API Keys, crie uma chave limitada ao canal `studio:bookings`, com permissões
   **Publish** e **Subscribe**.
3. Configure `ABLY_API_KEY` com essa chave em **ambos os projetos** na Vercel,
   em Settings → Environment Variables. Ela é usada apenas no servidor, sem
   prefixo `NEXT_PUBLIC_`. Não coloque a chave no código nem envie pelo chat.
4. Faça um novo deploy dos dois projetos. Localmente, adicione a variável aos
   arquivos `.env` já existentes na raiz e em `lucas-tatto-admin/` e reinicie.
5. Abra o admin autenticado e verifique o indicador **Ao vivo**. Crie um
   agendamento no outro aplicativo/navegador: a visualização do período
   correspondente deve atualizar sem recarregar a página.

É possível usar chaves separadas da mesma aplicação Ably: **Publish** no cadastro
e **Subscribe** no admin. Use aplicações Ably distintas para produção e testes;
os dois projetos de cada ambiente devem apontar para a mesma aplicação Ably.

O admin valida a sessão antes de emitir um token de uma hora, limitado a
**Subscribe** nesse canal. O navegador nunca recebe a chave secreta. As conexões
em tempo real ficam no Ably; a Vercel só atende publicação, autenticação e
consultas normais. A autenticação/renovação de sessão ainda pode acessar o Neon.

### Falhas e recuperação

- Sem a configuração, o admin mostra que a atualização ao vivo está indisponível.
  O botão **Atualizar**, a navegação e o retorno à aba continuam buscando dados.
- Ao conectar/reconectar ou recuperar a assinatura, o admin busca o estado atual
  para cobrir mudanças ocorridas durante a desconexão.
- A publicação é aguardada com tempo de requisição limitado e uma tentativa
  adicional. Se o Ably falhar, o agendamento continua salvo e o servidor registra
  um aviso. Não existe fila persistente de reenvio: nesse caso, o admin recupera
  o dado no próximo evento, reconexão, retorno à aba ou atualização manual.
- Alterações feitas diretamente por SQL não publicam eventos. Novos fluxos que
  alterem agendamentos devem publicar o mesmo aviso após confirmar a gravação.

Testes sem acessar serviços externos: `npm run test:realtime` na raiz;
`bun test tests/booking-events.test.js tests/bookings-api.test.js` no admin.
Para verificar em produção, teste também desconectar/reconectar o admin e
confirmar que os agendamentos criados durante a desconexão aparecem.

## Agendamento manual

A página inicial permite que um usuário autenticado registre uma sessão para um
cliente, informando nome, telefone, serviço em texto livre, valor, moeda (BRL ou
EUR), dia e horário. O cliente não precisa de uma conta. `Booking.userId` identifica
quem registrou o agendamento; os dados do cliente ficam no próprio agendamento.

Datas e horários são livres, inclusive datas passadas e horários fora do expediente.
O fluxo não consulta disponibilidade nem impede sobreposições. Novos registros
não recebem `slotId` ou duração presumida. O fuso do estúdio é
`Europe/Madrid` (Barcelona), com armazenamento em UTC. Cadastro, disponibilidade,
exibição e filtros da agenda usam esse fuso, incluindo o horário de verão.

A mudança de fuso não regrava os agendamentos existentes: os instantes em UTC
são preservados e passam a ser exibidos no horário de Barcelona. Registros
antigos cadastrados como se já estivessem no horário espanhol precisam de uma
revisão específica antes de qualquer correção dos dados.

A página `/bookings` mostra os agendamentos registrados pelo usuário, com todos
os campos. O admin mantém a visão de todos os registros e exibe os detalhes na
lista, no calendário e na agenda de hoje. O telefone é o contato do cliente.

Antes de iniciar as aplicações atualizadas, aplique a migration
`20261213120000_manual_booking_details` pelo projeto raiz:

```bash
npx prisma migrate deploy
npx prisma generate
```

A migration preserva os registros anteriores e copia nome, serviço e preço já
conhecidos. Telefone e preço desconhecidos continuam vazios. Os preços são
armazenados como decimais com duas casas, com moeda separada e sem conversão cambial.

Validação do formulário e dos valores: `npm run test:bookings`.
Validação das migrations em PostgreSQL descartável: `npm run test:db` (exige Docker).

## Banco compartilhado e histórico da agenda

O schema e o histórico de migrations continuam em `prisma/`. Cliente e admin
devem usar esse mesmo modelo e banco, com uma única etapa responsável por aplicar
as migrations. Não criar outro schema independente no projeto administrativo.

A migration `20261208120000_add_tattoo_availability` adiciona:

- `AvailabilitySlot`: início, fim e bloqueio manual dos horários definidos pelo
  Lucas. A agenda é única, independente do serviço; não há tabela de profissionais.
- `Booking.status`: `CONFIRMED`, `CANCELLED`, `COMPLETED` ou `NO_SHOW`.
- Vínculo da reserva com um horário, observações, data, responsável e motivo do
  cancelamento. Cancelar no novo fluxo deverá atualizar esses campos, sem apagar a reserva.
- Restrições no PostgreSQL para impedir intervalos inválidos ou sobrepostos e
  duas reservas não canceladas para o mesmo horário, inclusive sob concorrência.
  Horários consecutivos são permitidos. Reservas canceladas preservam o vínculo e
  permitem uma nova reserva; concluídas e faltas continuam ocupando o horário histórico.

As tabelas de autenticação permanecem sem papel `CLIENT`/`ADMIN`. O controle do
painel será implementado no servidor usando o `ADMIN_USER_ID` configurado manualmente;
esta migration não implementa a autorização do painel.

### Compatibilidade com horários anteriores

`Barbershop`, `BarbershopService` e `Booking.date` foram preservados para não quebrar
seus consumidores nem descartar dados. `Booking.slotId` é opcional: reservas
legadas e novos registros manuais podem não ter duração conhecida. O status inicial
delas é `CONFIRMED`: uma data passada não comprova conclusão ou falta.

As estruturas de disponibilidade e suas restrições permanecem para os registros
anteriores. Elas não limitam o novo cadastro manual. Cancelamentos continuam
atualizando status e metadados, sem apagar os registros.

Guardar datas em UTC e apresentar a agenda em `Europe/Madrid`. Os campos
`DateTime` mantêm o tipo `timestamp(3)` existente; a conversão de fuso é responsabilidade
da aplicação. Bloquear um horário não remove seu intervalo: para reutilizá-lo,
desbloquear o mesmo registro.

### Validação e aplicação

```bash
npx prisma validate
npx prisma generate
npm run test:db
```

O teste exige Docker e usa `postgres:16-alpine` em um container temporário sem
portas publicadas, sem volumes do projeto e sem ler `.env`. Aplica o histórico de
migrations com uma reserva legada, testa as restrições e remove o container ao terminar.

Para aplicar as migrations no banco de destino escolhido em `DATABASE_URL`:

```bash
npx prisma migrate deploy
```

As restrições CHECK, de exclusão e o índice único parcial são mantidos no SQL da
migration, pois não são representados integralmente neste schema do Prisma 5.
Usar as migrations para instalar essas garantias; `db push` não as substitui.
O `prisma/seed.ts` antigo apaga dados e cria exemplos de barbearia: não executá-lo
para esta migração.

---

This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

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

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/basic-features/font-optimization) to automatically optimize and load Inter, a custom Google Font.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js/) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/deployment) for more details.
