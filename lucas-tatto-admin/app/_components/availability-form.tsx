"use client"

import {
  breakOptions,
  calculateTimes,
  defaultAvailability,
  durationOptions,
  formatDuration,
  formatTime,
  isAvailabilitySettings,
  parseTime,
  weekdays,
  type AvailabilitySettings,
} from "@/app/_lib/availability"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { AvailabilityFormSkeleton } from "@/app/_components/skeletons/availability-form-skeleton"
import { ButtonLoading } from "@/app/_components/skeletons/button-loading"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ToggleGroup } from "@/components/ui/toggle-group"
import { ToggleGroupItem } from "@/components/ui/toggle-group-item"
import { useEffect, useState, type FormEvent } from "react"

type Draft = Omit<AvailabilitySettings, "openingMinute" | "closingMinute"> & {
  opening: string
  closing: string
}

function toDraft(settings: AvailabilitySettings): Draft {
  return {
    weekdays: settings.weekdays,
    opening: formatTime(settings.openingMinute),
    closing: formatTime(settings.closingMinute),
    durationMinutes: settings.durationMinutes,
    breakMinutes: settings.breakMinutes,
  }
}

export function AvailabilityForm() {
  const [draft, setDraft] = useState<Draft>(() => toDraft(defaultAvailability))
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState("")
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    let isActive = true

    async function loadAvailability() {
      try {
        const response = await fetch("/api/availability", { cache: "no-store" })
        const data = await response.json()
        if (!response.ok) throw new Error(data.error)
        if (isActive && isAvailabilitySettings(data)) setDraft(toDraft(data))
      } catch (error) {
        if (isActive) {
          setMessage(
            error instanceof Error
              ? error.message
              : "Não foi possível carregar a disponibilidade.",
          )
          setHasError(true)
        }
      } finally {
        if (isActive) setIsLoading(false)
      }
    }

    loadAvailability()
    return () => {
      isActive = false
    }
  }, [])

  const settings = {
    weekdays: draft.weekdays,
    openingMinute: parseTime(draft.opening),
    closingMinute: parseTime(draft.closing),
    durationMinutes: draft.durationMinutes,
    breakMinutes: draft.breakMinutes,
  }
  const times = isAvailabilitySettings(settings) ? calculateTimes(settings) : []

  function updateDraft(patch: Partial<Draft>) {
    setDraft((current) => ({ ...current, ...patch }))
    setMessage("")
    setHasError(false)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!isAvailabilitySettings(settings)) {
      setMessage(
        "Selecione ao menos um dia e horários de abertura e encerramento válidos.",
      )
      setHasError(true)
      return
    }

    setIsSaving(true)
    setMessage("")
    try {
      const response = await fetch("/api/availability", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error)
      setMessage("Disponibilidade salva.")
      setHasError(false)
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Não foi possível salvar a disponibilidade.",
      )
      setHasError(true)
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return <AvailabilityFormSkeleton />
  }

  return (
    <form onSubmit={handleSubmit} className="mt-10 max-w-5xl">
      <section className="grid gap-8 border-y border-border py-8 md:grid-cols-[190px_minmax(0,1fr)] md:gap-8 lg:grid-cols-[200px_minmax(0,1fr)]">
        <div>
          <h2 className="font-brand text-sm font-semibold text-foreground">
            Disponibilidade
          </h2>
          <p className="text-text-secondary mt-2 text-xs">
            Defina seu ritmo de trabalho.
          </p>
        </div>

        <div className="min-w-0 space-y-5">
          <fieldset disabled={isLoading || isSaving} className="space-y-5">
            <div>
              <p
                id="weekdays-label"
                className="mb-2.5 text-xs font-medium text-foreground"
              >
                Dias de atendimento
              </p>
              <ToggleGroup
                type="multiple"
                aria-labelledby="weekdays-label"
                value={draft.weekdays.map(String)}
                onValueChange={(values) =>
                  updateDraft({
                    weekdays: values.map(Number).sort((a, b) => a - b),
                  })
                }
                className="grid w-full grid-cols-7 gap-1 sm:gap-2"
              >
                {weekdays.map((day) => (
                  <ToggleGroupItem
                    key={day.value}
                    value={String(day.value)}
                    aria-label={day.label}
                    className="rounded-md! text-text-secondary h-[38px] min-w-0 border border-border bg-background px-0 text-[9px] font-medium hover:bg-hover hover:text-foreground data-[state=on]:border-confirmed/25 data-[state=on]:bg-confirmed-background data-[state=on]:text-confirmed sm:text-[10px]"
                  >
                    {day.label}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 sm:gap-4">
              <div>
                <label
                  htmlFor="opening"
                  className="mb-2 block text-xs font-medium"
                >
                  Abertura
                </label>
                <Input
                  id="opening"
                  type="time"
                  value={draft.opening}
                  onChange={(event) =>
                    updateDraft({ opening: event.target.value })
                  }
                  className="h-10 bg-background text-xs text-foreground [color-scheme:dark]"
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="closing"
                  className="mb-2 block text-xs font-medium"
                >
                  Encerramento
                </label>
                <Input
                  id="closing"
                  type="time"
                  value={draft.closing}
                  onChange={(event) =>
                    updateDraft({ closing: event.target.value })
                  }
                  className="h-10 bg-background text-xs text-foreground [color-scheme:dark]"
                  required
                />
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 sm:gap-4">
              <div>
                <label
                  htmlFor="duration"
                  className="mb-2 block text-xs font-medium"
                >
                  Duração padrão
                </label>
                <Select
                  value={String(draft.durationMinutes)}
                  onValueChange={(value) =>
                    updateDraft({ durationMinutes: Number(value) })
                  }
                >
                  <SelectTrigger
                    id="duration"
                    className="h-10 w-full border-border bg-background text-xs text-foreground"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {durationOptions.map((minutes) => (
                      <SelectItem key={minutes} value={String(minutes)}>
                        {formatDuration(minutes)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label
                  htmlFor="break"
                  className="mb-2 block text-xs font-medium"
                >
                  Intervalo entre sessões
                </label>
                <Select
                  value={String(draft.breakMinutes)}
                  onValueChange={(value) =>
                    updateDraft({ breakMinutes: Number(value) })
                  }
                >
                  <SelectTrigger
                    id="break"
                    className="h-10 w-full border-border bg-background text-xs text-foreground"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {breakOptions.map((minutes) => (
                      <SelectItem key={minutes} value={String(minutes)}>
                        {formatDuration(minutes)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </fieldset>
        </div>
      </section>

      <section className="grid gap-5 border-b border-border py-7 md:grid-cols-[190px_minmax(0,1fr)] md:gap-8 lg:grid-cols-[200px_minmax(0,1fr)]">
        <div>
          <h2 className="font-brand text-sm font-semibold">
            Horários disponíveis
          </h2>
          <p className="text-text-secondary mt-2 text-xs">
            Prévia para cada dia selecionado.
          </p>
        </div>
        <div>
          {times.length > 0 ? (
            <div className="flex flex-wrap gap-2" aria-live="polite">
              {times.map((time) => (
                <span
                  key={time}
                  className="rounded-md border border-border bg-panel px-3 py-2 text-xs text-foreground"
                >
                  {time}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-text-secondary text-xs">
              Ajuste os dias e a janela de atendimento para ver os horários.
            </p>
          )}
          <p className="text-text-secondary mt-3 text-xs">
            {times.length} {times.length === 1 ? "horário" : "horários"} por dia
          </p>
        </div>
      </section>

      <div className="mt-6 flex flex-wrap items-center justify-end gap-4">
        {message && (
          <p
            role={hasError ? "alert" : "status"}
            className={`text-xs ${hasError ? "text-cancelled" : "text-confirmed"}`}
          >
            {message}
          </p>
        )}
        <Button
          type="submit"
          disabled={isLoading || isSaving}
          className="min-w-36"
        >
          {isSaving ? <ButtonLoading label="Salvando" /> : "Salvar alterações"}
        </Button>
      </div>
    </form>
  )
}
