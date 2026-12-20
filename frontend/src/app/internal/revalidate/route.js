import { revalidateTag } from "next/cache";

export async function POST(request) {
  const secret =
    process.env.REVALIDATE_SECRET || (process.env.NODE_ENV === "production" ? "" : "dev-revalidate-secret");
  if (!secret || request.headers.get("x-revalidate-secret") !== secret) {
    return new Response(null, { status: 401 });
  }
  revalidateTag("site", { expire: 0 });
  return Response.json({ ok: true });
}
