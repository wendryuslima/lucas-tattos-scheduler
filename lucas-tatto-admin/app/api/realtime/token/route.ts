import { Rest } from "ably"
import { auth } from "@/app/_lib/auth"
import { bookingEventsChannel } from "@/app/_lib/booking-events"

const responseHeaders = { "Cache-Control": "private, no-store" }

export async function POST(request: Request) {
  const origin = request.headers.get("origin")
  if (origin && origin !== new URL(request.url).origin) {
    return Response.json(
      { error: "Origem inválida." },
      {
        status: 403,
        headers: responseHeaders,
      },
    )
  }

  const session = await auth.api.getSession({ headers: request.headers })
  if (!session) {
    return Response.json(
      { error: "Acesso não autorizado." },
      {
        status: 401,
        headers: responseHeaders,
      },
    )
  }

  const key = process.env.ABLY_API_KEY
  if (!key) {
    return Response.json(
      { error: "Atualização ao vivo indisponível." },
      {
        status: 503,
        headers: responseHeaders,
      },
    )
  }

  try {
    const client = new Rest({ key })
    const tokenRequest = await client.auth.createTokenRequest({
      clientId: session.user.id,
      ttl: 60 * 60 * 1_000,
      capability: JSON.stringify({ [bookingEventsChannel]: ["subscribe"] }),
    })
    return Response.json(tokenRequest, { headers: responseHeaders })
  } catch {
    return Response.json(
      { error: "Atualização ao vivo indisponível." },
      {
        status: 503,
        headers: responseHeaders,
      },
    )
  }
}
