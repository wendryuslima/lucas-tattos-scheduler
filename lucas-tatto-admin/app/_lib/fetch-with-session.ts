"use client"

export async function fetchWithSession(url: string, options?: RequestInit) {
  const response = await fetch(url, options)

  if (response.status === 401) {
    window.location.replace("/auth")
    throw new Error("Sessão encerrada.")
  }

  return response
}
