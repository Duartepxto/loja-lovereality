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

## Próximas tarefas

| Nº | Tarefa | Como verificar |
|---|---|---|
| 4b | Expandir o editor para criar produtos e variantes, editar traduções e imagens, gerir categorias e coleções e alterar o estado de publicação. Acrescentar pesquisa na loja. | Criar e publicar um produto com uma conta admin, encontrá-lo pelo catálogo da loja e verificar imagens, traduções e variantes. |
| 5 | Guardar carrinho, favoritos e moradas opcionais. Preparar gestão de dados da conta. | Recarregar a página, voltar a entrar e verificar que os dados da sessão certa foram recuperados. |
| 6 | Criar checkout com conta e como convidado, pagamentos sandbox, encomendas e tracking simulado. | Fazer os dois percursos e testar preço, stock, falha de pagamento e acesso privado à encomenda. |
| 7 | Permitir devoluções parciais e totais e acompanhar o estado. | Devolver um artigo e uma encomenda completa e confirmar os estados no cliente e no admin. |
| 8 | Aplicar a direção visual neutra com apontamentos de cor desde as primeiras páginas. Consolidar a coleção de outono, imagens, cartões com amostras de cor e animações subtis conforme os fluxos amadurecem. | Comparar a prévia em desktop e móvel e confirmar legibilidade, navegação por teclado e movimento reduzido. |
| 9 | Rever privacidade, segurança e qualidade da demonstração. | Validar permissões e isolamento de dados, testar recuperação, rever os fluxos completos e registar limitações da demo. |

## Base de dados e proteção

**Estado atual.** A loja local lê o catálogo de demonstração em MySQL com uma conta só de leitura. O carrinho e os favoritos ficam na sessão do browser. As contas e sessões da aplicação usam uma ligação limitada às tabelas de autenticação. Já existem permissões de cliente, admin e owner verificadas no servidor.

**Direção técnica.** A configuração local usa MySQL 8.4, Prisma 7 e Better Auth. O alojamento, as credenciais Google e o serviço de email continuam em aberto. A edição direta via Prisma Studio fica reservada à manutenção local.

**A implementar e provar.** Acesso à base só a partir do servidor e com permissões limitadas, segredos fora do Git, sessões protegidas, verificação de quem pode consultar ou editar cada recurso, cópias de segurança com teste de recuperação e regras de retenção e gestão de dados. No checkout, o servidor valida preço e stock. Os pagamentos de teste ficam no prestador e a loja não guarda dados completos de cartão. Aplicar e testar cada proteção quando entra a funcionalidade que dela precisa.
