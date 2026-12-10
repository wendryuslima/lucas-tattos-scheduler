"use server"

import { getAvailableTimes } from "@/app/_lib/availability"

export async function getAvailableTimesForDate(dateKey: string) {
  return getAvailableTimes(dateKey)
}
