import { Rest } from "ably"

// Shared protocol with the admin. Only a change signal leaves this application.
const channelName = "studio:bookings"

export async function publishBookingChanged(): Promise<boolean> {
  const key = process.env.ABLY_API_KEY
  if (!key) {
    console.warn("[booking-events] ABLY_API_KEY ausente; aviso não enviado.")
    return false
  }

  try {
    const client = new Rest({
      key,
      httpRequestTimeout: 2_500,
      httpMaxRetryCount: 1,
    })
    await client.channels.get(channelName).publish("changed", null)
    return true
  } catch {
    // The booking has already committed. Do not encourage a duplicate submission
    // by reporting a failed booking if only the notification failed.
    console.warn(
      "[booking-events] Agendamento salvo, mas o aviso não foi enviado.",
    )
    return false
  }
}
