# Tarefas do LoveReality

Usamos esta lista para escolher a próxima tarefa, experimentar o resultado na prévia e marcar o que foi verificado. Os números servem para indicar uma tarefa pelo chat. Para cada entrega, registar o que passou e o que ficou pendente no [estado do projeto](LOVEREALITY_STATUS.md).

## Concluído e verificado

- [x] Preparar a branch `fundacao-tecnica` e validar a versão original.
- [x] Migrar para Next.js 16 e React 19 e compilar a versão de produção.
- [x] Criar URLs para catálogo, produtos, coleções e favoritos. Testar no Edge a navegação, variantes, favoritos, carrinho, menu móvel, recarregamento e página em falta.
- [x] Retirar a transição antiga, a newsletter simulada e as promessas comerciais de exemplo.
- [x] 1. Preparar português, inglês e espanhol com URLs próprias e seletor no computador e no menu móvel. Verificar no Edge a troca de idioma no produto, as traduções, a preferência no endereço inicial e a preservação do carrinho e dos favoritos na sessão.
- [x] 2. Criar o modelo e a migração de catálogo em MySQL, importar as 23 peças fictícias e ligar a loja. Verificar edição local, catálogo, variantes e proteção contra escrita pela conta da loja.
- [x] 3. Implementar autenticação local por email e palavra-passe e permissões de cliente, admin e owner. Verificar criação de conta, login, saída, atribuição e revogação de acessos. Preparar o fluxo Google.
- [ ] 3a. Criar a conta de owner do proprietário e configurar as credenciais Google OAuth. Validar o login Google com uma conta de teste e escolher o serviço de email para verificação e recuperação de palavra-passe.
- [x] 4a. Criar o painel para pesquisar catálogo e editar preço e stock por variante. Verificar leitura na loja, validação, edições concorrentes e acesso de owner e admin.
- [x] 4b. Criar produtos e variantes, editar traduções e imagens, gerir categorias e coleções e publicar. Acrescentar pesquisa na loja nos três idiomas.
- [x] 5. Persistir carrinho e favoritos de cliente, importar a sessão de convidado ao entrar, gerir moradas guardadas por escolha do cliente, exportar dados e registar pedidos de eliminação.
- [x] 6. Implementar o simulador local original, encomendas, acompanhamento e gestão de expedição. O checkout público evoluiu para Stripe em modo de teste com conta obrigatória.
- [x] 7. Devoluções parciais e totais por artigo, acompanhamento e reembolso simulado na administração.
- [x] 8a. Aplicar a base neutra com apontamento verde, campanha inicial de Outono 26 e fotografias para quatro peças em destaque.
- [x] 8b. Completar as 23 galerias e ligar os looks da campanha Última Volta aos produtos.
- [x] 8c. Refinar carrinho, checkout e carregamento, ilustrar as etapas registadas pela equipa e acrescentar as políticas da demonstração nos três idiomas.
- [x] 9a. Verificar no Edge os percursos de demonstração e o isolamento de dados. Executar testes automatizados, build e recuperação da base local.

- [x] 8d. Publicar 46 variantes de cor, quatro fotografias por variante e um guia de tamanhos editável na base de dados local.
- [x] 9b. Publicar a montra de demonstração na Vercel. Verificar o acesso sem sessão, o catálogo, as variantes e o guia de tamanhos em mobile.

## Publicação com Stripe

A [demo pública](https://loja-lovereality.vercel.app/pt) oferece registo, início de sessão e checkout de teste. A [auditoria](LOVEREALITY_AUDITORIA.md) descreve a arquitetura e os testes de 7 de dezembro de 2026.

1. [x] **Integrar Stripe Checkout em sandbox com conta obrigatória.** O servidor calcula preços e portes, reserva stock e valida a assinatura dos eventos. A encomenda fica paga no evento de confirmação. A expiração ou o cancelamento devolvem o stock. [Stripe Checkout](https://docs.stripe.com/checkout/fulfillment?ui=full-page) · [Chaves de teste](https://docs.stripe.com/keys)
2. [x] **Preparar MySQL para a demo com encomendas.** A base na Railway tem sete migrações, catálogo fictício e medidas. As quatro ligações da Vercel têm permissões distintas e usam TLS. O webhook está ativo em modo de teste.
3. [x] **Testar uma compra completa no link partilhável.** Verificados o bloqueio para visitantes sem sessão, o registo, a compra com o cartão oficial de teste da Stripe, o histórico, o cancelamento e a reposição do stock. A repetição do webhook foi verificada em ambiente local.
4. [ ] **Ampliar a cobertura do teste público.** Verificar um cartão recusado no Stripe, repetir a compra completa em mobile e percorrer os estados vazios em PT, EN e ES. O layout do checkout, o recálculo de portes e a navegação do carrinho já foram verificados em ecrãs móveis.

## Depois da demo com Stripe

- [ ] Configurar email transacional para confirmação da encomenda, verificação de conta e recuperação de palavra-passe. Validar o login Google com uma conta de teste se for ativado.
- [ ] Definir política de retenção e tratamento de pedidos de eliminação, testar restauro e preparar faturação, impostos, envios e devoluções reais antes de ativar pagamentos em produção.

## Base de dados e proteção

A Vercel executa a aplicação e liga-se ao MySQL 8.4 na Railway. O MySQL distingue leitura de catálogo, autenticação, gestão de catálogo e operações de compra. As sessões Better Auth determinam os papéis de cliente, admin e owner no servidor. Visitantes mantêm carrinho e favoritos na sessão do browser. Clientes autenticados guardam-nos no MySQL e podem optar por guardar moradas.

O servidor valida preço, portes e stock antes do redirecionamento para a Stripe. O checkout exige conta e aceita apenas pagamentos de teste. O pedido de eliminação é registado para análise. A edição direta via Prisma Studio fica reservada à manutenção local.
