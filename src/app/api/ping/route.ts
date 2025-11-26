export const runtime = "nodejs";

export async function GET() {
  return new Response("pong /api/ping", {
    status: 200,
    headers: { "content-type": "text/plain" },
  });
}