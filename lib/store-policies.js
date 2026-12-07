import { mainlandFreeShippingCents } from "./delivery";

const freeShippingThreshold = mainlandFreeShippingCents / 100;

export const storePolicies = {
  delivery: {
    title: "Shipping and tracking",
    paragraphs: {
      pt: [
        "A demonstração simula envios para Portugal Continental, Madeira, Açores, Espanha, França, Alemanha, Itália, Países Baixos, Reino Unido e Estados Unidos. O custo é apresentado antes de confirmar a encomenda. Não existe expedição física.",
        `Em Portugal Continental, o envio simulado é gratuito em encomendas com subtotal de ${freeShippingThreshold} € ou mais. Para os outros destinos, o checkout apresenta o custo após a escolha da morada ou região.`,
        "O seguimento mostra as etapas registadas pela equipa da demonstração. O percurso pode incluir transporte aéreo. Podes voltar a esta informação pelo histórico da tua conta.",
      ],
      en: [
        "The demo simulates shipping to mainland Portugal, Madeira, the Azores, Spain, France, Germany, Italy, the Netherlands, the UK and the US. You can see the cost before confirming your order. No parcel is physically shipped.",
        `Demo shipping to mainland Portugal is free for order subtotals of €${freeShippingThreshold} or more. For other destinations, checkout shows the cost after you select an address or region.`,
        "Tracking displays the stages recorded by the demo team and can include air transport. You can return to this information through your account history.",
      ],
      es: [
        "La demo simula envíos a Portugal continental, Madeira, Azores, España, Francia, Alemania, Italia, Países Bajos, Reino Unido y Estados Unidos. Verás el coste antes de confirmar el pedido. No se envían paquetes físicos.",
        `El envío simulado a Portugal continental es gratuito cuando el subtotal alcanza los ${freeShippingThreshold} €. Para los demás destinos, el coste aparece al elegir la dirección o región.`,
        "El seguimiento muestra las etapas registradas por el equipo de la demo y puede incluir transporte aéreo. Puedes volver a esta información desde el historial de tu cuenta.",
      ],
    },
  },
  returns: {
    title: "Returns and refunds",
    paragraphs: {
      pt: [
        "Podes pedir uma devolução até 30 dias após a entrega simulada. Abre a encomenda, escolhe as peças e as quantidades e indica o motivo. Podes devolver parte da encomenda ou todos os artigos elegíveis.",
        "A equipa pode registar a receção, recusar o pedido ou simular o reembolso. Acompanha o resultado na mesma página. O processo não gera etiquetas de transporte nem movimentos de dinheiro.",
      ],
      en: [
        "You can request a return within 30 days of simulated delivery. Open the order, select the items and quantities, and enter a reason. You can return part of the order or all eligible items.",
        "The team can mark items as received, decline the request or simulate a refund. Check the same page for updates. The process does not generate shipping labels or transfer money.",
      ],
      es: [
        "Puedes solicitar una devolución durante los 30 días posteriores a la entrega simulada. Abre el pedido, elige los artículos y cantidades e indica el motivo. Puedes devolver parte del pedido o todos los artículos elegibles.",
        "El equipo puede registrar la recepción, rechazar la solicitud o simular un reembolso. Consulta el estado en la misma página. El proceso no genera etiquetas de envío ni mueve dinero.",
      ],
    },
  },
  accounts: {
    title: "Account and checkout",
    paragraphs: {
      pt: [
        "Para experimentar uma compra tens de iniciar sessão. A conta dá acesso ao histórico, aos favoritos e ao carrinho. Guardar uma morada para compras futuras é opcional.",
        "Usa apenas dados fictícios ou de teste para experimentar a compra.",
      ],
      en: [
        "Sign in to try a purchase. Your account gives you access to your history, favourites and cart. Saving an address for future orders is optional.",
        "Use sample or test data when trying a purchase.",
      ],
      es: [
        "Inicia sesión para probar una compra. Tu cuenta da acceso al historial, los favoritos y el carrito. Guardar una dirección para futuros pedidos es opcional.",
        "Usa únicamente datos ficticios o de prueba para probar una compra.",
      ],
    },
  },
  privacy: {
    title: "Privacy and demo data",
    paragraphs: {
      pt: [
        "O carrinho e os favoritos do convidado ficam na sessão do navegador. Ao entrar com uma conta, a loja guarda o carrinho e os favoritos na base de dados. A morada usada na encomenda faz parte do seu registo e só fica guardada para reutilização se escolheres essa opção.",
        "Na gestão de dados da conta podes exportar os teus dados e registar um pedido de eliminação para análise. O pedido fica registado e requer tratamento posterior.",
      ],
      en: [
        "Guest carts and favourites are kept in the browser session. When you sign in, the shop stores the cart and favourites in the database. The delivery address is part of the order record and is saved for reuse only if you choose that option.",
        "In account data settings you can export your data and log a deletion request for review. Requests are recorded for later handling.",
      ],
      es: [
        "El carrito y los favoritos de invitado se guardan en la sesión del navegador. Al iniciar sesión, la tienda guarda el carrito y los favoritos en la base de datos. La dirección de envío forma parte del pedido y solo se conserva para reutilizarla si eliges esa opción.",
        "En la gestión de datos de la cuenta puedes exportar tus datos y registrar una solicitud de eliminación para revisión. La solicitud queda registrada para su gestión posterior.",
      ],
    },
    link: { path: "/account/data", title: "Manage account data" },
  },
  terms: {
    title: "Demo terms and payments",
    paragraphs: {
      pt: [
        "A LoveReality é uma demonstração de uma loja online. O catálogo, os preços, o stock, as imagens e os percursos de entrega ilustram como funcionaria uma loja. Confirmar uma encomenda não cria uma compra real.",
        "O pagamento decorre no Stripe em modo de teste. Usa os números de cartão de teste do Stripe. Os dados do cartão são introduzidos na página do Stripe e nenhum valor é cobrado.",
      ],
      en: [
        "LoveReality is an online shop demo. The catalogue, prices, stock, images and delivery routes illustrate how a shop could work. Confirming an order does not create a real purchase.",
        "Payment uses Stripe in sandbox mode. Use Stripe test card numbers on its hosted page. No money is charged.",
      ],
      es: [
        "LoveReality es una demostración de tienda en línea. El catálogo, los precios, el stock, las imágenes y las rutas de entrega ilustran cómo funcionaría una tienda. Confirmar un pedido no implica una compra real.",
        "El pago usa Stripe en modo de prueba. Utiliza los números de tarjeta de prueba en su página. No se realizará ningún cargo.",
      ],
    },
  },
};
