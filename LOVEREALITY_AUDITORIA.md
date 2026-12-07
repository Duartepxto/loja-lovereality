# Auditoria técnica da LoveReality

**7 de dezembro de 2026** · [Demo pública](https://loja-lovereality.vercel.app/pt) · [Código validado](https://github.com/Duartepxto/loja-lovereality/commit/556f0656f7dcb2dbd5f641fdce9a17df1b63f48b)

A LoveReality é uma loja de roupa de demonstração em português, inglês e espanhol. O catálogo, as contas e as encomendas são persistentes na demo pública. Os produtos, os portes e a expedição são fictícios. Para encomendar é preciso iniciar sessão. A Stripe executa o pagamento em modo de teste, sem movimento de dinheiro.

## Arquitetura e escolha das tecnologias

| Tecnologia | O que faz e por que a usamos |
| --- | --- |
| **Next.js 16 e Node.js 24** | Correm a aplicação na Vercel. O App Router dá endereços próprios às páginas e aos idiomas. As ações de servidor dão ao checkout e à gestão um lugar para validar sessão, permissões e dados junto à base. As rotas API recebem os pedidos de autenticação e os eventos assinados da Stripe. |
| **React 19, JavaScript e TypeScript** | React gere os elementos interativos, como a galeria, os filtros e o carrinho. JavaScript e JSX mantêm a compatibilidade com os componentes existentes. TypeScript verifica contratos no código que trata dados, sessão e pagamentos. O servidor continua a validar os dados que chegam do browser. |
| **CSS, Tailwind e Framer Motion** | CSS e Tailwind definem o layout e a identidade visual. Framer Motion e as transições CSS suportam os movimentos da loja. As animações do acompanhamento ilustram estados registados na encomenda. |
| **MySQL 8.4 e Prisma 7** | MySQL preserva as relações entre produtos, variantes, clientes e encomendas. As transações permitem reservar e devolver stock de forma consistente. Prisma descreve o esquema, versiona as alterações com migrações e expõe consultas tipadas ao servidor. |
| **Better Auth** | Trata o registo, a palavra-passe e as sessões. O projeto define os papéis e as regras de acesso. O código de integração com Google está preparado e depende de credenciais próprias para ficar disponível. |
| **Stripe Checkout** | Aloja o formulário do cartão e emite eventos assinados. A LoveReality envia o total validado e guarda o identificador da sessão de teste. Os dados do cartão ficam no formulário da Stripe. |
| **GitHub, Vercel e Railway** | GitHub guarda o código, as migrações e os testes. A Vercel executa a aplicação publicada a partir da branch `fundacao-tecnica`. A Railway aloja o MySQL em separado, pelo que uma nova publicação do site usa os mesmos dados. |

## Onde procurar no código

| Se quiseres perceber… | Começa aqui |
| --- | --- |
| Rotas, idiomas e navegação | [`app/[locale]/layout.jsx`](app/%5Blocale%5D/layout.jsx), [`lib/locales.mjs`](lib/locales.mjs), [`lib/messages/`](lib/messages/) |
| Produtos, preços, variantes, galerias e tamanhos | [`lib/catalog.server.ts`](lib/catalog.server.ts), [`prisma/schema.prisma`](prisma/schema.prisma), [`prisma/seed.ts`](prisma/seed.ts), [`docs/autumn-media.md`](docs/autumn-media.md) |
| Login, sessão e papéis | [`lib/auth-config.ts`](lib/auth-config.ts), [`lib/auth.server.ts`](lib/auth.server.ts), [`lib/auth-rules.ts`](lib/auth-rules.ts), [`scripts/create-owner.ts`](scripts/create-owner.ts) |
| Carrinho, favoritos, moradas e dados da conta | [`lib/commerce.server.ts`](lib/commerce.server.ts), [`app/[locale]/account/`](app/%5Blocale%5D/account/), [`app/api/me/export/route.ts`](app/api/me/export/route.ts) |
| Checkout e eventos da Stripe | [`app/[locale]/checkout/stripe-actions.ts`](app/%5Blocale%5D/checkout/stripe-actions.ts), [`lib/stripe-sandbox.ts`](lib/stripe-sandbox.ts), [`lib/stripe.server.ts`](lib/stripe.server.ts), [`app/api/stripe/webhook/route.ts`](app/api/stripe/webhook/route.ts) |
| Acompanhamento, administração e devoluções | [`app/[locale]/orders/`](app/%5Blocale%5D/orders/), [`app/[locale]/admin/`](app/%5Blocale%5D/admin/), [`components/OrderJourney.jsx`](components/OrderJourney.jsx) |
| Verificações repetíveis | [`tests/`](tests/), [workflow do GitHub](.github/workflows/checks.yml), [instruções locais](README.md) |

O catálogo separa um produto das suas variantes de cor e tamanho. Cada variante tem SKU e stock próprios. Os nomes e descrições traduzidos, imagens, categorias, coleções e medidas são armazenados separadamente. No histórico, cada linha da encomenda guarda os dados e o preço no momento da compra, para que uma atualização posterior do catálogo preserve o registo da encomenda.

## Da montra ao pagamento

1. Um visitante pode guardar produtos e preparar o carrinho no browser. Ao entrar na conta, a loja combina esses dados com o carrinho e os favoritos do cliente. Guardar a morada para compras futuras exige uma ação explícita no formulário.
2. O checkout confirma a identidade da sessão e recalcula a encomenda com os SKUs, preços e stock do MySQL. Os valores são tratados em cêntimos. Os portes simulados dependem do país e da região, com regras próprias para Portugal continental, Madeira e Açores.
3. O servidor pede uma sessão à Stripe com uma chave de teste. Verifica o domínio do checkout, o identificador `cs_test_`, a moeda e o total. Reserva o stock numa transação antes de apresentar o URL ao cliente. A revisão `556f065` acrescentou suporte para o formato `/g/pay/` observado na Stripe e manteve a validação do domínio e do modo de teste.
4. O browser abre o formulário alojado na Stripe. Voltar à loja permite ver uma encomenda pendente. A confirmação assinada da Stripe é que permite marcar a encomenda como paga.
5. O webhook valida a assinatura, rejeita eventos em modo real e compara a sessão com a encomenda e o total esperados. Repetir um evento sobre uma encomenda já concluída preserva o estado. Cancelar ou expirar um pagamento pendente devolve a quantidade reservada.

[Cartões de teste da Stripe](https://docs.stripe.com/testing) · [Eventos do Stripe Checkout](https://docs.stripe.com/checkout/fulfillment)

## Proteção e operação

- **Base de dados.** A demo na Railway contém sete migrações e começou com 23 produtos fictícios, zero contas e zero encomendas. A Vercel usa quatro acessos separados para leitura de catálogo, autenticação, operações de compra e edição de catálogo. O acesso de manutenção fica na Railway. O MySQL exige TLS e o certificado do servidor cobre o endereço usado pelo cliente. Uma mudança desse endereço obriga a atualizar o certificado e a configuração. [Plano gratuito da Railway](https://docs.railway.com/pricing/free-plan)
- **Contas.** O registo público atribui o papel de cliente. O servidor verifica a propriedade das encomendas e os papéis nas operações administrativas. Admin e owner podem gerir catálogo e encomendas. A gestão de equipa está reservada ao owner e exige email verificado para promover uma conta.
- **Segredos.** As chaves de teste da Stripe, o segredo do webhook, o segredo das sessões e os acessos MySQL ficam nas variáveis protegidas do projeto na Vercel. A aplicação valida no servidor os prefixos das chaves de teste e rejeita sessões e eventos de modo real.
- **Dados de cliente.** O pedido de eliminação fica registado para análise. A exportação depende da sessão do próprio cliente. O acompanhamento e as devoluções têm estados reais na base, com logística e reembolsos simulados.
- **Alojamento.** O plano gratuito da Railway pode suspender o serviço quando o crédito mensal se esgota. A ligação pública TCP e o certificado são mantidos pelo projeto. A Railway assinalou no painel que a alteração do template passa essa manutenção para o proprietário. [Âmbito de suporte da Railway](https://docs.railway.com/databases#database-support-scope)

## Verificação desta entrega

| Verificação | Resultado |
| --- | --- |
| Testes automatizados e TypeScript | 15 testes passaram e `npm run typecheck` terminou com sucesso. A Vercel compilou e publicou a correção. |
| Catálogo público | O catálogo abriu a partir de MySQL e a ficha do Limiar Bomber apresentou os tamanhos e o estado de stock. |
| Sessão e permissões | O checkout pediu início de sessão a um visitante. Uma conta fictícia foi criada e entrou no checkout. A mesma conta recebeu 404 na área de gestão. |
| Pagamento aprovado | Compra de 129,00 € com cartão oficial de teste. A loja mostrou «Encomenda confirmada» e «Pago (simulado)» no detalhe e no histórico. |
| Cancelamento | Uma segunda compra reservou uma unidade. O stock passou de 11 para 10 durante a reserva e regressou a 11 após o cancelamento. |
| Assinaturas e repetição | O teste local validou a rejeição de eventos sem assinatura ou de modo real, o tratamento de duplicados e a proteção quando o total diverge. |

O teste público manteve uma conta fictícia e duas encomendas, uma paga em teste e outra cancelada. O teste desta publicação cobriu o fluxo em desktop. A recusa de cartão no Stripe e a repetição do percurso completo em mobile ficam por validar.

## Estado da demo e evolução comercial

O primeiro owner da base online, o Google OAuth e o email transacional ficam por configurar nesse ambiente. As alterações locais em curso para recuperação de palavra-passe e imagens continuam na cópia de trabalho. O [estado do projeto](LOVEREALITY_STATUS.md) conserva o histórico e a [lista de tarefas](LOVEREALITY_TAREFAS.md) reúne as verificações ainda pendentes.

Uma abertura comercial teria de definir um ambiente e uma base de produção, faturação, impostos, transportadoras, devoluções, privacidade, retenção e recuperação de dados. A demonstração atual mantém a Stripe em modo de teste.
