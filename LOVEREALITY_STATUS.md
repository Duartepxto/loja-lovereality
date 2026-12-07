# Estado do LoveReality

## 7 de dezembro de 2026 — integração em `main` e checkout

- O checkout agrupa contacto, entrega e pagamento numa página. Em desktop, o resumo ocupa a coluna lateral. Em mobile, o resumo aparece antes do botão de pagamento. O nome da conta preenche o destinatário inicial e o cliente pode alterá-lo.
- Integrados na branch principal a fundação técnica, as imagens de catálogo, a configuração opcional de email para contas e a documentação. O checkout público exige conta e usa o Stripe em modo de teste.

## 7 de dezembro de 2026 — demo pública com Stripe e MySQL

- A Vercel publica a branch `fundacao-tecnica`. A revisão `556f065` foi validada com MySQL 8.4 na Railway, 23 produtos de demonstração e sete migrações aplicadas. As ligações usam TLS com certificado verificado e permissões distintas para catálogo, contas, operações e edição.
- O checkout público exige sessão iniciada. Uma compra de 129,00 € com o cartão de teste da Stripe apareceu como «Pago (simulado)» no detalhe e no histórico. O cancelamento de outro pagamento devolveu a unidade reservada ao stock. Uma conta de cliente recebeu 404 na área de gestão.
- A configuração online inclui chaves Stripe de teste e um webhook assinado. A auditoria identifica os controlos usados, a configuração operacional e os cenários ainda por testar. [Auditoria técnica](LOVEREALITY_AUDITORIA.md)

## 3 de dezembro de 2026 — verificação da base técnica

A branch local `fundacao-tecnica` foi criada a partir de `main` no commit `378f4d52b39c1e09602e32d5daf9c194c865ab27`, a revisão da auditoria. As verificações usaram Windows, Node.js `24.13.0`, npm `11.6.2`, Next.js `14.2.35` e React `18.3.1`.

| Verificação | Resultado |
|---|---|
| `npm ci` | Instalou as versões do ficheiro de bloqueio. A primeira tentativa falhou por falta de acesso ao registo no sandbox. A repetição com acesso à rede instalou 102 pacotes. |
| `npm run build` | Concluiu com a homepage estática. Emitiu um aviso de dados desatualizados do Browserslist. |
| `npm run start -- -H 127.0.0.1 -p 43192` | O servidor de produção arrancou e `GET /` devolveu HTTP 200 com o conteúdo esperado. O teste HTTP precisou de acesso local fora do sandbox. |

Para repetir no Windows, usar `npm.cmd ci`, `npm.cmd run build` e `npm.cmd run start -- -H 127.0.0.1 -p 43192`. Com o servidor a correr, abrir `http://127.0.0.1:43192/` ou consultar a resposta HTTP noutra janela. O projeto não tem scripts próprios de testes, lint ou typecheck. Esta verificação validou o arranque e o HTML da homepage. As interações no browser continuam por verificar.

## Plano de migração

1. Usar esta revisão como referência e verificar no browser a navegação, o detalhe de produto, os seletores de cor e tamanho, os favoritos e o carrinho antes da migração. Repetir os mesmos percursos depois para detetar regressões.
2. Migrar Next.js e React numa alteração dedicada. A política oficial lista Next.js 16 como Active LTS, 15 em manutenção e 14 fora de suporte. A proposta é usar uma versão estável corrigida da série 16, confirmar as versões exatas e dependências entre pacotes antes da instalação e manter o Node 24 como base. O guia do Next.js 16 indica Node 20.9 como mínimo. [Política de suporte](https://nextjs.org/support-policy) · [Guia 14 → 15](https://nextjs.org/docs/app/guides/upgrading/version-15) · [Guia 15 → 16](https://nextjs.org/docs/app/guides/upgrading/version-16)
3. Rever os pontos de compatibilidade dos dois guias, em especial React 19, Framer Motion e a compilação com Turbopack e PostCSS. Confirmar também se alguma API de pedidos usada no código exige migração para acesso assíncrono. Rever o manifesto e o ficheiro de bloqueio para perceber o que mudou.
4. Repetir a instalação a partir do ficheiro de bloqueio, a compilação, a verificação HTTP e os percursos no browser. Só passar à introdução gradual de TypeScript, às rotas e aos idiomas depois de confirmar a migração.

A atualização de dependências está por executar. As decisões de produto e o plano geral estão na [atualização de contexto](LOVEREALITY_ATUALIZACAO_CONTEXTO.md).

## 3 de dezembro de 2026 — migração e rotas reais

- Atualizados Next.js para 16.5.0 e React e React DOM para 19.3.1. Mantidos Tailwind 3 e Framer Motion 11. Os scripts de desenvolvimento e compilação usam Webpack, porque a ligação local do worker PostCSS do Turbopack foi bloqueada neste ambiente Windows.
- A navegação simulada foi substituída por rotas do Next.js para catálogo, secções, produtos, coleções e favoritos. Os produtos têm links próprios. O carrinho e os favoritos são partilhados entre páginas em memória.
- Retirados a cortina de transição que atrasava a navegação, o formulário de newsletter simulado, controlos sem função e promessas comerciais de exemplo. Checkout fica explicitamente indisponível. A coleção de outono ainda está em planeamento e os conteúdos editoriais antigos continuam como amostras.
- Verificação no Edge antes e depois da migração passou para abrir produto, marcar favorito, selecionar cor e tamanho, adicionar ao carrinho, ajustar quantidade e remover. Na versão final também passaram a página de favoritos, recarregamento, histórico, filtro por categoria, abertura de coleção, menu móvel e 404 para produto desconhecido.
- A compilação de produção passou com Webpack e gerou 35 páginas. O aviso do Browserslist mantém-se. A base de idiomas e TypeScript, persistência de dados, checkout e acabamento visual ficam para fases seguintes.

## Idiomas

- Criadas as rotas `/pt`, `/en` e `/es` com idioma no HTML, títulos traduzidos e preços em euros formatados por idioma. A raiz usa português de Portugal na primeira visita e memoriza a preferência selecionada. Endereços antigos sem idioma encaminham para a versão portuguesa.
- O seletor fica no cabeçalho em desktop e no menu em ecrãs pequenos. Mantém página, parâmetros e âncora ao mudar de idioma. Foram traduzidos os textos da loja e as descrições de demonstração. Os nomes de peças e campanhas mantêm-se.
- O carrinho e os favoritos passaram para a sessão do separador para manter o conteúdo entre idiomas, navegação e recarregamento. A persistência por conta ficará para a fase da base de dados.
- A compilação de produção passou. O teste em Edge validou o primeiro acesso, os três idiomas, a troca na página de produto, a preferência guardada, o carrinho, os favoritos, os endereços antigos, o título do catálogo, a abertura de coleção, o menu a 320 px e o HTTP 404 para produto desconhecido e idioma não suportado.

## Dados do catálogo e coleção de outono

- Criada a base local MySQL 8.4 e aplicada a migração inicial Prisma 7.10.1. O modelo inclui produtos, traduções, categorias, coleções, imagens e variantes com SKU, stock e publicação. A loja liga-se com uma conta só de leitura e a manutenção usa uma conta separada.
- A coleção de demonstração Outono 26 contém 23 peças originais, 69 traduções e 188 variantes. Os tipos foram retirados da leitura dos 62 itens da coleção FW26 · 03 em destaque na Nude Project. Cores e lavagens do mesmo tipo foram agrupadas. O seed pode ser repetido e preserva as edições dos registos existentes.
- O catálogo lê alterações do MySQL em cada pedido. Inclui filtros por categoria e cor, páginas de coleção e fichas com tamanhos reais de demonstração. O carrinho identifica cada artigo pelo SKU. As fotografias de campanha e o painel de administração autenticado ficam pendentes. Prisma Studio permite editar localmente os dados através da conta de manutenção.
- Passaram a verificação TypeScript, o build e o teste Edge ligado ao MySQL. Foram verificadas as contagens, os filtros, o tamanho único, a variante esgotada, o carrinho ao trocar de idioma, a atualização de preço, o 404 de um artigo em rascunho e a recusa de escrita na base pela conta da loja.

## Contas e permissões

- Implementados registo e login por email e palavra-passe, sessões no MySQL e saída com Better Auth. A conta de serviço de autenticação só tem acesso às tabelas `auth_*`. A conta da loja mantém acesso de leitura ao catálogo.
- O registo cria clientes. A criação do primeiro owner é feita por um comando local com introdução oculta da palavra-passe. Admin e owner podem abrir a área de gestão. Só o owner pode gerir a equipa e atribuir acesso a contas com email verificado.
- A configuração Google OAuth está preparada e o botão aparece quando existem credenciais. O teste confirmou o URL de autorização e o callback com configuração fictícia. A autorização real depende de um cliente OAuth no Google Cloud. Contas com endereços iguais não são associadas automaticamente.
- No Edge passaram os testes de registo, início e fim de sessão, separação de cliente/admin/owner, atribuição só a conta verificada e revogação numa sessão aberta. As contas fictícias de teste foram removidas. A conta real de owner, a verificação e a recuperação por email e o painel de edição de catálogo continuam pendentes.

## Painel de catálogo — preço e stock

- Owner e admin já conseguem listar e pesquisar produtos por nome ou SKU na loja, abrir um produto e guardar o preço ou o stock de cada variante. O servidor valida o papel e os valores antes de escrever. A conta MySQL do painel tem escrita limitada às colunas de preço e stock e à data de alteração do produto.
- O formulário recusa gravar se o valor mudou desde que a edição começou. A loja lê as alterações no MySQL e mostra de imediato o preço e a disponibilidade atualizados quando a página é consultada.
- Passaram o typecheck, o build, a revisão local 21st e os testes Edge com ecrã móvel, pesquisa por SKU, preço, stock a zero, valores inválidos, conflito de edição e revogação de permissões num formulário aberto. O produto e as contas de teste foram removidos.
- A criação de produtos, os restantes campos e a conta real de owner continuam pendentes.

## Demonstração de compra e devolução

- O painel passou a criar produtos em rascunho, gerir traduções, variantes, imagens, categorias e coleções e publicar ou arquivar. A pesquisa da loja encontra produtos publicados por texto ou SKU.
- Carrinho, favoritos e moradas opcionais de cliente são guardados no MySQL. Foram acrescentados exportação privada de dados e registo de pedidos de eliminação. Os pedidos de eliminação esperam tratamento operacional.
- O simulador local aprova, recusa ou cancela o pagamento sem cobrar. Preço, envio simulado e disponibilidade são verificados no servidor, e o stock só é debitado numa aprovação. Clientes com conta têm histórico. Convidados guardam o endereço privado da encomenda no browser. A administração regista envio, código de acompanhamento, entrega, devolução e reembolso simulados.
- Aplicada a migração de contas, encomendas e devoluções. Passaram testes unitários, verificação TypeScript, build e testes Edge com publicação, pesquisa traduzida, conta, convidado, pagamento recusado, stock, acesso privado, entrega e devolução parcial. A recuperação de backup foi testada numa base descartável, onde foram confirmados os 23 produtos e três registos de migração do projeto.
- O teste de concorrência confirmou que um cancelamento não altera o stock, que duas compras simultâneas vendem a última unidade apenas uma vez e que repetir o pedido aprovado não duplica a encomenda.
- [Campanha Outono 26](docs/autumn-media.md): imagem de campanha e quatro fotografias de produto geradas. As restantes peças usam imagens de substituição.
