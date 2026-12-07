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
- [x] 6. Checkout de demonstração por conta e convidado, com simulador local, encomendas, acompanhamento e gestão de expedição.
- [x] 7. Devoluções parciais e totais por artigo, acompanhamento e reembolso simulado na administração.
- [x] 8a. Aplicar a base neutra com apontamento verde, campanha inicial de Outono 26 e fotografias para quatro peças em destaque.
- [x] 8b. Completar as 23 galerias e ligar os looks da campanha Última Volta aos produtos.
- [x] 8c. Refinar carrinho, checkout e carregamento, ilustrar as etapas registadas pela equipa e acrescentar as políticas da demonstração nos três idiomas.
- [x] 9a. Verificar no Edge os percursos de demonstração e o isolamento de dados. Executar testes automatizados, build e recuperação da base local.

- [x] 8d. Publicar 46 variantes de cor, quatro fotografias por variante e um guia de tamanhos editável na base de dados local.
- [x] 9b. Publicar a montra de demonstração na Vercel. Verificar o acesso sem sessão, o catálogo, as variantes e o guia de tamanhos em mobile.

## Próxima sessão

A [demo pública](https://loja-lovereality.vercel.app/pt) está online. A revisão de 5 de dezembro de 2026 confirmou que Conta e Finalizar compra ainda indicam indisponibilidade nesse ambiente. O checkout com simulador e a gestão de encomendas já existem na versão local.

1. [x] **Integrar Stripe Checkout em sandbox com conta obrigatória.** O servidor calcula preços e portes, reserva stock e valida a assinatura dos eventos. A encomenda fica paga no evento de confirmação. A expiração ou o cancelamento devolvem o stock. [Stripe Checkout](https://docs.stripe.com/checkout/fulfillment?ui=full-page) · [Chaves de teste](https://docs.stripe.com/keys)
2. [ ] **Preparar MySQL para a demo com encomendas.** Criar uma base online separada com dados fictícios, aplicar as migrações e carregar o catálogo e as medidas. Configurar as ligações na Vercel e registar o webhook no sandbox Stripe. A opção gratuita avaliada foi [Aiven para MySQL](https://aiven.io/docs/products/mysql/concepts/mysql-free-tier).
3. [ ] **Testar uma compra completa no link partilhável.** Entrar com uma conta de teste e confirmar o total, um pagamento aprovado, uma recusa, um cancelamento e o reenvio do mesmo webhook. Rever a encomenda, o estado do stock e o acompanhamento em mobile.
4. [ ] **Rever os pontos de entrada da demo.** Nas rotas em que as contas ou o checkout ainda estiverem desativados, mostrar uma mensagem de demonstração com uma ação útil para voltar à loja. Confirmar navegação, carrinho e estados vazios em PT, EN e ES, em desktop e mobile.

## Depois da demo com Stripe

- [ ] Configurar email transacional para confirmação da encomenda, verificação de conta e recuperação de palavra-passe. Validar o login Google com uma conta de teste se for ativado.
- [ ] Definir política de retenção e tratamento de pedidos de eliminação, testar restauro e preparar faturação, impostos, envios e devoluções reais antes de ativar pagamentos em produção.

## Base de dados e proteção

**Estado atual.** A loja local lê o catálogo de demonstração em MySQL com uma conta só de leitura. O carrinho e os favoritos ficam na sessão do browser. As contas e sessões da aplicação usam uma ligação limitada às tabelas de autenticação. Já existem permissões de cliente, admin e owner verificadas no servidor.

**Direção técnica.** A configuração local usa MySQL 8.4, Prisma 7 e Better Auth. A montra está alojada na Vercel e usa os dados de demonstração do repositório. A base online, as credenciais Google e o serviço de email continuam em aberto. A edição direta via Prisma Studio fica reservada à manutenção local.

**Demonstração atual.** As ligações de catálogo, autenticação, editor e operações usam contas MySQL com permissões distintas. O checkout valida preço e stock no servidor e usa um simulador local, sem pedir dados de cartão. O endereço privado da encomenda de convidado dá acesso ao acompanhamento e à devolução. O pedido de eliminação fica registado para análise. Retenção, alojamento e processos operacionais continuam pendentes para uso público.
