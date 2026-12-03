# Estado do LoveReality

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
