export const runtime = "nodejs";

export async function GET() {
  return new Response("tap OK", {
    status: 200,
    headers: { "content-type": "text/plain" },
  });
}