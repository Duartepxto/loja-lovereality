# Guia de revisão de interfaces mobile

Usar este guia em projetos deste chat. Começar pelo que a pessoa tenta fazer no telemóvel. Cada componente deve ajudar a encontrar informação, tomar uma decisão ou concluir uma ação. Depois verificar o comportamento com dados reais de exemplo, ecrãs estreitos e estados incompletos.

## Ideias do vídeo

Arshan Adili apresenta onze exemplos de botões. A lista abaixo regista quando cada ideia pode ajudar. [Vídeo original](https://www.instagram.com/p/Dgp_nxgSOdu/)

| Ideia | Quando usar |
| --- | --- |
| Indicador de espera seguido de confirmação | Mostrar o pedido em curso e confirmar só quando a operação terminar. Uma confirmação já visível, como a abertura de um carrinho atualizado, basta. |
| Pressionar para preencher | Reservar para ações especiais que beneficiam de confirmação deliberada. Garantir uma alternativa para teclado e toque simples. |
| Deslizar para confirmar | Usar quando há uma razão concreta para evitar toques acidentais. Disponibilizar uma ação equivalente sem arrasto. |
| Pequeno movimento quando há erro | Pode destacar o campo. Uma mensagem junto ao campo deve indicar o problema e como corrigir. Respeitar a preferência de movimento reduzido. |
| Reação do coração | Confirmar que o favorito mudou de estado. Manter a indicação acessível mesmo sem animação. |
| Botão que se expande para outro ecrã | Usar quando a continuidade entre origem e destino ajuda a orientação. Manter a transição breve e opcional. |
| Confirmação ao copiar | Mostrar «Copiado» depois de a área de transferência aceitar a ação, por exemplo ao copiar um número de seguimento. |
| Explicar um botão desativado | Dizer o que falta ou qual o limite, junto ao botão. Num ecrã tátil a explicação tem de estar visível sem hover. |
| Menu aberto pelo botão de adicionar | Serve um grupo de ações relacionadas. As opções devem ter nomes próprios e ser acessíveis por teclado. |
| Reação de um interruptor | Deve ficar claro se a opção está ligada e se a alteração foi guardada. O movimento é facultativo. |
| Material translúcido | Só aplicar quando ajuda a indicar profundidade ou a preservar contexto. Confirmar contraste sobre o conteúdo real. |

## Padrões a detetar e corrigir

| Padrão | Correção |
| --- | --- |
| Páginas compostas por cartões, pílulas e etiquetas decorativas | Agrupar pelo conteúdo e pela ação. Usar divisórias e espaço antes de acrescentar outra superfície. |
| Ações pequenas, juntas ou dependentes do rato | Medir a área interativa, incluindo as cores, setas e ícones. Procurar aproximar os controlos principais de 44 px em mobile. A WCAG 2.2 define um mínimo de 24 × 24 px, com exceções de espaçamento e contexto. |
| Todos os estados parecem iguais | Distinguir espera, sucesso, erro e indisponibilidade com texto e sem depender apenas de cor ou movimento. |
| Animações que atrasam, tapam conteúdo ou exigem gestos | Preferir feedback proporcional à ação, respeitar movimento reduzido e dar alternativas ao arrasto. Movimento contínuo deve poder ser controlado quando competir com a leitura. |
| Desktop empilhado no telemóvel | Reordenar pela tarefa. Rever largura, tamanhos de texto, teclado, barras fixas, margens seguras e o que aparece antes da ação principal. |
| Interface que só funciona quando tudo corre bem | Testar estados vazio, ocupado, esgotado, ligação lenta, texto longo e mudança de idioma. Confirmar que erros preservam dados e permitem repetir. |
| Fotografia, tipografia ou texto de preenchimento genéricos | Usar materiais e vocabulário próprios do projeto. Numa loja, confirmar que a imagem corresponde à cor escolhida e que preço, quantidade e portes estão claros. |

[Catálogo de padrões visuais](https://sloppatterns.com/) · [Tamanho de alvos](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) · [Mensagens de estado](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) · [Movimento contínuo](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html) · [Pesquisa Baymard sobre checkout](https://baymard.com/blog/payment-ux)

## Aplicação na LoveReality

- **Produto:** os dois botões de compra partilham o mesmo estado de espera. A disponibilidade explica a seleção de tamanho e o botão móvel dá o próximo passo.
- **Catálogo e favoritos:** os seletores de cor conservam os quadrados discretos e têm uma área interativa maior. O indicador de cor distingue o estado base da pré-visualização do rato. Os favoritos mantêm o estado premido com uma área móvel maior.
- **Carrinho:** cada linha mostra a fotografia e liga à página da cor comprada. O limite de stock é explicado junto ao controlo da quantidade. O carrinho atualizado confirma a adição sem uma segunda mensagem sobre o botão de checkout.
- **Mensagens:** os avisos de erro podem ser anunciados por leitores de ecrã. O feedback decorativo respeita a preferência por movimento reduzido.

Para validar, percorrer o catálogo, ficha de produto, cabaz e checkout com teclado e com toque a 320, 390 e 430 px. Repetir com uma variante esgotada, quantidade no máximo e uma cor alternativa. Verificar os textos PT, EN e ES e medir o que precisa de ser fácil de tocar.
