# LoveReality — atualização de contexto e planeamento

**Data:** 3 de dezembro de 2026  
**Destinatário:** chat que realizou a auditoria técnica inicial  
**Objetivo:** transmitir a conversa e as decisões posteriores à auditoria, para continuar o planeamento sem perder contexto.

## Como usar este documento

Este ficheiro complementa `LOVEREALITY_CONTEXT.md`, que continua a ser a referência da auditoria e da arquitetura proposta. Não transforma recomendações em decisões aprovadas. Quando houver dúvida, perguntar ao proprietário; explicar alternativas, consequências e recomendações em linguagem acessível. O proprietário está a aprender e quer compreender o raciocínio e o código, em vez de usar o assistente como caixa-preta.

Nesta fase foi pedido planeamento e passagem de contexto. **Não foi autorizado implementar funcionalidades, alterar código, atualizar dependências nem voltar a fazer uma auditoria integral.** Não inventar produtos reais, fotografia real, fornecedores, condições comerciais, sustentabilidade ou dados empresariais. Não assumir que a aplicação funciona só porque existe código: a auditoria foi estática e não executou build, servidor, browser ou testes de integração.

## Estado do repositório

- Repositório GitHub: https://github.com/Duartepxto/loja-lovereality
- Cópia local: `C:\Users\duart\Documents\ChatGPT\Love Reality`.
- Branch verificada: `main`, acompanhando a referência local `origin/main`.
- HEAD: `378f4d52b39c1e09602e32d5daf9c194c865ab27`, o mesmo da auditoria de 3 de dezembro de 2026.
- Na verificação, não havia alterações locais detetadas. A referência remota local coincidia; essa verificação posterior não consultou novamente o GitHub.
- A cópia foi obtida com histórico Git, branches remotas, tags e atualização de eventuais submódulos e Git LFS. O checkout não é shallow.
- Não foi feita nova auditoria, nem alteração de código, nem teste de runtime nesta conversa. Verificar de novo o Git antes de futuras alterações.

## Baseline da aplicação auditada

A revisão é um protótipo de loja de roupa com linguagem editorial e mediterrânica. Tem homepage, campanhas, catálogo estático de 12 produtos, detalhe de produto, escolhas locais de cor/tamanho, filtros e ordenação limitados, favoritos e carrinho em memória, navegação desktop/mobile e animações. As imagens dos produtos são placeholders. Utiliza JavaScript, React 18, Next.js 14 com App Router, CSS, Tailwind e Framer Motion. A única rota identificada foi `/`; as vistas mudam por estado React.

Segundo a auditoria não existe backend de negócio, base de dados, autenticação, stock por variante, encomendas, pagamentos, checkout funcional, administração, persistência de carrinho ou favoritos, pesquisa implementada ou páginas individuais reais de produtos e coleções. Categorias/filtros estão parcialmente incompletos; não foram encontrados testes, lint, typecheck ou CI configurados. Consultar o contexto original para pormenores e limites. Afirmações comerciais existentes no protótipo não foram verificadas e não devem ser apresentadas como reais.

## Objetivo e forma de trabalho — confirmado

- LoveReality é o projeto ativo; concluir uma aplicação de cada vez.
- Criar uma loja de roupa full-stack demonstrável, tão próxima quanto possível de uma loja real e que também sirva de portefólio.
- **Preservar a possibilidade de futura operação comercial real.** A demonstração inicial usa produtos/conteúdo fictícios identificados como tal e pagamentos exclusivamente sandbox. Não implica abertura iminente ao público nem configuração de pagamentos reais.
- Usar tarefas pequenas, revisões e testes adequados. Explicar os planos e critérios de aceitação antes de implementar funcionalidades complexas.
- Usar e atualizar documentos de contexto/estado para transferir progresso; no fim de fases relevantes, atualizar `LOVEREALITY_CONTEXT.md` e criar/atualizar `LOVEREALITY_STATUS.md` com implementação, testes, limitações e próximos passos. Este documento é uma atualização de passagem, não declara que a implementação começou.

## Decisões de produto

### Idiomas, mercados e moeda

- Idiomas iniciais: português, inglês e espanhol, com troca de idioma. A solução deve permitir mais idiomas no futuro. Textos da interface e conteúdos de produtos/coleções precisarão de tradução. Permanência da escolha, URLs por idioma e tratamento de traduções em falta são propostas técnicas a fechar.
- Moeda inicial: euro; preparar a possibilidade de outras moedas no futuro sem as implementar por defeito.
- Simular envios para Portugal continental, Madeira, Açores e vários países internacionais. O proprietário referiu a intenção de simular para todos os países e depois especificou vários países; **lista exata, cobertura efetiva, zonas, custos e prazos continuam por definir**. Idioma, moeda e destino são escolhas distintas.

### Cliente, conta e compra como convidado

- A primeira versão deve suportar **compra com conta e como convidado**.
- A conta deve oferecer histórico e acompanhamento de encomendas, favoritos, carrinho guardado, gestão de dados e moradas guardadas quando a pessoa escolher guardá-las.
- O armazenamento de uma morada no livro de moradas deve depender de escolha explícita do cliente. A morada necessária para executar e registar uma encomenda pode precisar de ser tratada no contexto dessa encomenda mesmo sem ser guardada para reutilização; explicar finalidade e regras ao desenhar o fluxo.
- Proposta para convidados: acesso privado à encomenda através de link enviado por email, para acompanhamento e devoluções. Possível associação posterior à conta após verificação de controlo do email; detalhes de segurança e fluxo ainda por aprovar. O proprietário aprovou ambos os percursos, não um mecanismo técnico definitivo.
- Acompanhar encomendas na aplicação; distinguir estado interno da encomenda de tracking efetivo de transportadora. Integrações logísticas reais não foram escolhidas.

### Devoluções

- Criar um percurso online para devolver um ou vários artigos, quantidades parciais ou eventualmente toda a encomenda; acessível a clientes com conta e a convidados.
- Cliente deve poder acompanhar o processo; admin deve conseguir gerir pedidos e atualizar estados. O proprietário gostaria de uma experiência bem desenhada, com animações cuidadas.
- Fluxo proposto para discussão: selecionar artigos/quantidades e motivo; ver opções; confirmar; acompanhar estados como recebido, aguardando envio, recebido para verificação e reembolso processado. Tratar pedidos repetidos, quantidades já devolvidas, falhas e devoluções parciais. O nome exato e as transições dos estados ainda não foram aprovados.
- Na demo, transporte e reembolso serão simulados ou em sandbox, claramente identificados. Não prometer integrações reais.
- Como referências consultadas: Zara Portugal permite pedidos online por conta e por link para convidados (https://www.zara.com/pt/pt/help-center/HowToReturn); Parfois oferece também seleção dos artigos e métodos de devolução (https://www.parfois.com/pt/pt/help-center-how-to-return.html). Políticas e custos destas lojas diferem e não foram adotados como condições LoveReality.
- Proposta: simular entrega ao domicílio e devolução em ponto de entrega, mostrando prazos e custos antes de confirmar. Valores, prazo, condições, métodos, regras para reembolsos, artigos defeituosos e países não estão aprovados. Validar obrigações legais e operacionais por mercado antes de operar de verdade.

### Owner e administradores

- Existem owner e admins. O owner deve poder gerir a equipa administrativa, incluindo atribuir e remover acessos.
- A administração deve permitir gerir a operação necessária: produtos, variantes, SKU, imagens de produto, categorias, coleções, stock, encomendas, estados, tracking e devoluções. Acesso aos dados de clientes apenas conforme necessário.
- O proprietário distinguiu gestão de produtos e respetivas imagens da personalização estrutural das imagens/campanhas do site: estas últimas seriam trabalho de desenvolvimento, não um construtor de site para admins.
- Definir permissões exatas por papel, proteção da conta owner, criação/revogação de acessos e segurança administrativa durante o planeamento. Não assumir que todos os admins podem gerir a equipa.

### Catálogo e conteúdo

- A primeira coleção será **de outono**, com roupa adequada a camadas e possibilidades de estilo.
- Não foi escolhido o número de peças. O proprietário quer um drop limitado, inspirado em peças e coleções de referência, sem necessidade de muitos produtos. Criar uma coleção e identidade próprias.
- Organizar produtos por tipo/categoria e coleção, com cores que permitam filtrar; outras tags podem ser consideradas. Produto e combinações de cor/tamanho devem permitir distinguir disponibilidade e stock, incluindo casos como tamanho único. A relação precisa de ser modelada e aprovada.
- Pretende-se criar conteúdo fictício coerente com recurso a IA: imagens das peças, fotos em modelos, fotografia de produto e banners, mantendo a estética da coleção. Antes de uma loja real, verificar que as imagens representam fielmente as peças vendidas e que existem direitos adequados.
- Não inventar stock, fornecedores, alegações ou condições reais. Definir peças, descrições, imagens e dados demo mais tarde.

## Direção visual — decisões e exploração

- Referência indicada pelo proprietário: https://nude-project.com/pt-pt. A página foi consultada como referência, mas não foi feita uma análise visual detalhada; não alegar que essa análise já ocorreu.
- O proprietário gosta de aspeto clássico, bem organizado, preciso e clean, tipografia limpa, boas grelhas, atenção aos detalhes e animações discretas que transmitam qualidade premium. Gosta da relação entre cores e fotos da coleção e de seletores de cor em pequenos círculos nos cartões de produto.
- Evoluir a identidade existente, sem tratar a alteração como rebranding definitivo. O verde atual pode ser reavaliado.
- Direção escolhida entre três opções: **base neutra com apontamentos de cor**. Cor exata, tipografia concreta, paleta final, fotografia e componentes continuam por decidir. A coleção de outono pode ter uma paleta própria sem definir toda a marca.
- Propostas: transições subtis para menus, carrinho e fotografia; considerar alteração da imagem ao interagir com um seletor de cor, indicador de seleção/disponibilidade e navegação rápida. Respeitar preferência por movimento reduzido e acessibilidade. Estas interações concretas ainda não foram aprovadas individualmente.
- Não há outros links de inspiração por agora. Quando apropriado, analisar visualmente a referência e desenvolver um brief visual e imagens coerentes, mantendo identidade própria.

## Privacidade e dados — orientação proposta

O proprietário pediu ajuda para encontrar boas soluções. Recomendações iniciais, sujeitas a desenho e validação: recolher o mínimo necessário; proteger acessos e ligações à base de dados; cópias de segurança; contas administrativas protegidas; permitir ao cliente consultar/corrigir dados e remover moradas guardadas; preparar pedidos de exportação e eliminação. Utilizar prestador de pagamento para evitar guardar dados completos de cartão na aplicação. Definir retenção, acesso e processos de privacidade antes de operação real. Eliminar uma conta não significa necessariamente poder apagar imediatamente todas as encomendas, porque podem existir obrigações de conservação; o RGPD prevê exceções ao apagamento: https://eur-lex.europa.eu/legal-content/EN-PT/TXT/?uri=CELEX%3A32016R0679. A base jurídica e os prazos precisam de avaliação específica, não foram decididos.

## Arquitetura técnica explicada — proposta ainda por aprovar

Foi apresentada ao proprietário a proposta de um **monólito modular Next.js**: uma aplicação full-stack num projeto, com responsabilidades separadas por módulos, em vez de vários serviços independentes desde o início. Antes de a aprovar, o proprietário pode querer comparar com frontend e backend separados. A questão foi colocada mas ainda não foi respondida.

- **TypeScript:** linguagem com tipos para contratos e domínio; introdução gradual no código novo e migração progressiva do JavaScript. Não substitui validação de dados em execução.
- **React:** componentes e interações da interface; browser para menus, variantes, feedback e animações.
- **Next.js/App Router:** páginas, URLs, renderização e backend na mesma aplicação. Server Components para leituras e Client Components para interações; Route Handlers onde forem necessários contratos HTTP ou webhooks.
- **Node.js:** ambiente de execução do servidor.
- **MySQL:** base relacional para catálogo, variantes, utilizadores, carrinhos, encomendas e devoluções.
- **Prisma:** modelo e acesso tipado aos dados e migrações; recomendação original Prisma 7, sujeita a confirmar suporte e versões no momento da implementação.
- **CSS/Tailwind existentes:** base para visual e responsividade; decidir como os organizar, sem adicionar framework por hábito.
- **Framer Motion existente:** animações que acrescentem valor, com movimento reduzido e verificação de compatibilidade.
- **Git/GitHub:** histórico, branch de trabalho e alterações pequenas.
- **Validação runtime:** Zod foi sugerido, ainda não escolhido. **Testes:** Vitest e Playwright sugeridos, não aprovados nem instalados. Autenticação/sessões, pagamentos sandbox, email, imagens e alojamento ainda por escolher.
- Recomendação original: atualizar Next.js 14 para versão suportada, com 16 como alvo considerado à data da auditoria; verificar versões, suporte, Node e compatibilidade no momento da implementação, antes de alterar dependências. Não assumir que os números sugeridos serão sempre atuais.
- Não introduzir Express, Laravel, microserviços, Redis, filas distribuídas ou Redux sem necessidade demonstrada. Isto é recomendação, não proibição definitiva. Laravel pode ser estudado separadamente no futuro.

O browser trata de interação e apresentação; o servidor é a autoridade para preços, stock, permissões e encomendas. Nunca expor credenciais da base de dados. Revalidar preço, disponibilidade e variantes no checkout. Guardar valores monetários em unidades mínimas inteiras. `OrderItem` deve preservar um snapshot do nome, SKU, variante e preço na compra. Controlar concorrência e stock com transações adequadas. Validar assinaturas de webhooks e garantir idempotência para que eventos repetidos não produzam efeitos duplicados. Definir reserva ou baixa de stock, expiração, falhas e cancelamentos antes da implementação.

Modelo conceptual proposto no contexto original: User, Session conforme auth, Address, Product, ProductImage, Category, Collection e relações, ProductVariant, Inventory, Cart, CartItem, Order, OrderItem, Payment e PaymentEvent. Agora acrescentar o desenho de devoluções e respetivos artigos, estados e reembolsos, e permissões owner/admin. **Nenhum schema foi aprovado.**

## Envio, checkout e demonstração

O fluxo pretendido é: admin cria produto e variantes com stock; cliente descobre e escolhe artigo; adiciona ao carrinho; compra com conta ou como convidado; servidor valida dados, preço e stock; inicia pagamento sandbox; confirma resultado de forma segura; cliente acompanha encomenda; admin gere operação; cliente pode iniciar devolução parcial ou total e acompanhá-la. Testar casos de stock insuficiente, concorrência, pagamento falhado e evento de pagamento repetido. Email/link, tracking, envio, devolução e reembolso precisam de cenários de demonstração e integrações reais claramente distinguidos.

Produtos e preços da demonstração não definem uma operação comercial. Antes de uma abertura real serão necessárias decisões e validação adequadas sobre pagamentos, impostos, faturação, políticas, direitos dos consumidores, privacidade, logística e países. Não presumir que a demonstração por si só garante conformidade ou prontidão comercial.

## Ordem de trabalho proposta — a confirmar

O proprietário quer primeiro esclarecer e planear, e acabou de indicar preferência por **funcionalidades primeiro**, ponderando o design em paralelo ou depois. Não interpretar isto como decisão de ignorar o visual: preservar uma direção neutra coerente e decidir a ordem detalhada em conjunto. Não iniciar implementação antes de fechar esta discussão e receber o pedido para avançar.

0. **Alinhar o plano:** discutir monólito vs frontend/backend separados; fechar critérios da V1, prioridades, fluxos, línguas, mercados e decisões técnicas essenciais. Registar o que continua pendente.
1. **Baseline e fundação:** verificar Git e branch de trabalho; estabelecer como executar, testar e recuperar a versão atual; avaliar versões e plano seguro de atualização; introduzir bases técnicas gradualmente quando autorizado.
2. **Estrutura e navegação:** rotas reais, idiomas e estrutura acessível, preservando a interface existente como ponto de partida. Sequência exata de idiomas/design pode ser ajustada.
3. **Dados e catálogo:** definir modelo e variantes, configurar base de dados e migrações, criar dados fictícios e leitura persistente. Estabelecer autorização administrativa mínima antes de expor a gestão de catálogo.
4. **Identidade e administração:** contas, permissões owner/admin, gestão da equipa e catálogo/stock; assegurar que autorização é validada no servidor. A autenticação administrativa mínima pode anteceder ou acompanhar a fase 3.
5. **Descoberta e conta:** categorias, coleções, pesquisa, filtros e ordenação; páginas de produto; favoritos, dados e moradas opcionais; carrinho persistente para conta e convidados, com regra de associação ao iniciar sessão.
6. **Encomendas e checkout:** preços e stock validados no servidor, cenários de concorrência, checkout com conta ou convidado, prestador sandbox, pagamentos/eventos idempotentes, confirmação e tracking simulado.
7. **Devoluções:** pedidos parciais/totais, gestão administrativa, estados, reembolso de teste e acesso seguro para convidados.
8. **Design e conteúdo aprofundados:** definir paleta, tipografia, componentes, animações e produzir imagens da coleção. Trabalhar o design em paralelo quando útil e consolidá-lo após os fluxos principais, conforme a preferência funcional; a posição exata ainda deve ser confirmada.
9. **Qualidade e demonstração:** testes unitários/integração/E2E onde façam sentido, acessibilidade, responsive, erros e estados vazios, segurança/privacidade, CI, documentação e eventual alojamento de demonstração. Testar ao longo de todas as fases, não apenas no fim.

### Primeiras cinco frentes candidatas de implementação, depois de aprovado o plano

1. Estabelecer baseline reproduzível e validações básicas do projeto atual, criar branch de trabalho e definir atualização controlada das dependências.
2. Preparar estrutura técnica e navegação com rotas reais, incluindo estratégia para português, inglês e espanhol.
3. Definir e implementar o modelo de dados e catálogo persistente com produtos, variantes, categorias, coleções e stock.
4. Implementar identidade e autorização de owner/admin suficientes para gerir catálogo e equipa com segurança.
5. Implementar descoberta e experiência de compra inicial: pesquisa/filtros, detalhe do produto e carrinho persistente; seguir depois para checkout, encomendas e devoluções.

A ordem e a divisão são propostas: fundação de autenticação administrativa deve existir antes de qualquer gestão de catálogo exposta; escolhas de stack e critérios de aceitação precedem código.

## Pendências para discutir

- Aprovar ou alterar a arquitetura e stack; comparação com backend separado se o proprietário quiser.
- Detalhar mercados e lista de países simulados, zonas, custos, prazos, devoluções e tracking.
- Definir regras exatas para convidados, links privados, recuperação de acesso e associação posterior de encomendas.
- Fechar permissões owner/admin, recuperação de conta e requisitos de proteção administrativa.
- Escolher solução de autenticação, pagamentos sandbox, emails, imagens e alojamento; validar custos, disponibilidade e compatibilidade antes de decidir.
- Definir modelo de stock/reservas, estados de encomenda e devolução, cancelamentos e reembolsos parciais.
- Definir comportamento de carrinho/favoritos para convidados, sincronização quando entram e duração da persistência.
- Decidir traduções, idioma por defeito, URLs e tratamento de conteúdo não traduzido.
- Escolher peças, quantidades, estrutura de tamanhos, imagens e textos fictícios para o drop de outono.
- Detalhar a direção visual, paleta, tipografia e componentes; analisar a referência visualmente.
- Determinar dados necessários, retenção, exportação/eliminação e regras de segurança e privacidade, com validação adequada antes de operar de verdade.
- Estabelecer critérios de aceitação, estratégia de testes, compatibilidade e entrega para cada fase.

## Próximo passo solicitado ao outro chat

Ler esta atualização em conjunto com o contexto anterior, reconhecer as decisões confirmadas e as pendências, e ajudar a continuar o planeamento técnico e de produto com explicações acessíveis. Comparar alternativas quando relevante, propor uma ordem detalhada e critérios de aceitação. Não repetir a auditoria nem iniciar alterações sem pedido explícito.
