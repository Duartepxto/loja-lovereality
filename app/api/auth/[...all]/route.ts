import { getAuthServices } from "@/lib/auth.server";

export const runtime = "nodejs";

function handle(request: Request) {
  const services = getAuthServices();
  if (!services) return Response.json({ code: "AUTH_UNAVAILABLE" }, { status: 503 });
  return services.auth.handler(request);
}

export const GET = handle;
export const POST = handle;
