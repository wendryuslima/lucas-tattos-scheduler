## Componentes

- Use componentes da biblioteca shadcn/ui o máximo possível ao criar/modificar components (veja https://ui.shadcn.com/ para a lista de componentes disponíveis).
- Quando necessário, crie componentes e funções reutilizáveis para reduzir a duplicidade de código.
- **NUNCA** crie mais de um componente no mesmo arquivo. Cada componente deve ter seu próprio arquivo.
- Antes de criar um novo componente, **SEMPRE** use Context7 para verificar se já existe um componente do shadcn/ui que possa ser utilizado. Caso exista, instale-o.
- **SEMPRE** use o componente `Button` do shadcn/ui (`@/components/ui/button`) para botões. **NUNCA** use `<button>` nativo diretamente.



## Estilização

- **NUNCA** use cores hard-coded do Tailwind (como `text-white`, `text-white/70`, `bg-black`, `bg-white`, `text-black`, `border-[#f1f1f1]`, `bg-[#2b54ff]`, `bg-[oklch(...)]` etc.). **SEMPRE** use as cores do tema definidas em @app/globals.css (ex: `text-background`, `text-background/70`, `bg-foreground`, `text-foreground`, `bg-primary`, `text-primary-foreground`, `border-border` etc.). Caso a cor necessária não exista no tema, crie uma nova variável CSS em @app/globals.css seguindo o padrão existente.
- Antes de criar uma nova variável de cor, **SEMPRE** busque na documentação do shadcn/ui sobre theming e veja se realmente é necessário.
- **SEMPRE** veja os componentes que podem ser reutilizados para construção de uma página em @components/ui/page.tsx.

## Autenticação

- **NUNCA** use middleware para verificação de autenticação. **SEMPRE** faça a verificação de sessão na própria página usando `authClient.useSession()`.
- Páginas protegidas devem redirecionar para `/auth` caso o usuário não esteja logado.
- A página de login (`/auth`) deve redirecionar para `/` caso o usuário já esteja logado.

## Server Actions e acesso a dados

- No projeto da raiz e no `lucas-tatto-admin`, use Server Actions para mutações internas da interface, seguindo o padrão de `app/_actions`.
- Crie as actions em arquivos TypeScript com nomes em kebab-case e a diretiva `"use server"`. Importe a função no componente em vez de criar um Route Handler com `POST`, `PUT`, `PATCH` ou `DELETE` e chamá-lo por `fetch` apenas para essa operação interna.
- Confira sessão e permissões aplicáveis dentro de cada action, antes de acessar ou alterar dados protegidos. A verificação de sessão na interface não substitui a autorização no servidor.
- Valide os argumentos no servidor mesmo quando houver tipagem TypeScript e validação no formulário. Retorne erros esperados de forma serializável e preserve os estados de carregamento, sucesso e erro da interface.
- Para leituras, prefira consultas no servidor quando adequadas à página. Mantenha Route Handlers `GET` quando a interface precisar buscar dados pelo cliente, como filtros e navegação do calendário; não converta toda leitura em Server Action automaticamente.
- Mantenha Route Handlers necessários para autenticação, webhooks, integrações e APIs com consumidores externos.
- Após uma mutação, revalide os caminhos ou dados afetados quando houver cache que precise ser atualizado.

## Imagens

- **SEMPRE** use o componente `Image` do Next para renderizar imagens.
