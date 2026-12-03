import { getSession } from "@/lib/auth.server";
import { getCommerceDatabase, readCustomerShop } from "@/lib/commerce.server";

export async function GET() {
  const headers = { "Cache-Control": "private, no-store" };
  const session = await getSession();
  if (!session) return new Response(null, { status: 401, headers });
  const database = getCommerceDatabase();
  if (!database) return new Response(null, { status: 503, headers });
  const userId = session.user.id;
  const [shop, addresses, orders, deletion] = await Promise.all([
    readCustomerShop(userId),
    database.customerAddress.findMany({ where: { userId }, omit: { userId: true } }),
    database.storeOrder.findMany({
      where: { userId }, include: { items: true, returns: { include: { items: true } } },
      omit: { userId: true, guestAccessHash: true, attemptId: true },
    }),
    database.privacyRequest.findUnique({ where: { userId }, select: { requestedAt: true } }),
  ]);
  return Response.json({
    exportedAt: new Date().toISOString(),
    profile: { name: session.user.name, email: session.user.email, emailVerified: session.user.emailVerified },
    ...shop, addresses, orders, deletion,
  }, { headers: { ...headers, "Content-Disposition": 'attachment; filename="lovereality-data.json"' } });
}
