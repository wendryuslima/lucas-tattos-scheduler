"use client"

import { useState, type FormEvent } from "react"
import dayjs from "dayjs"
import { ptBR } from "date-fns/locale"
import { CalendarIcon, ClockIcon } from "lucide-react"
import { useSession } from "next-auth/react"
import { toast } from "sonner"
import { createBooking } from "../_actions/create-booking"
import SigInDialog from "./sign-in-dialog"
import { Button } from "./ui/button"
import { ButtonLoading } from "./skeletons/button-loading"
import { Card, CardContent } from "./ui/card"
import { Dialog, DialogContent, DialogTrigger } from "./ui/dialog"
import { Input } from "./ui/input"
import { Label } from "./ui/label"
import { Calendar } from "./ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select"
import { cn } from "../_lib/utils"
import { maskCurrency, unmaskCurrency } from "../_lib/currency-mask"
import {
  formatInternationalPhone,
  maskPhone,
  phoneCountries,
  type PhoneCountry,
} from "../_lib/phone-mask"
import { CountryFlag } from "./country-flag"

interface BookingFormProps {
  initialService?: { id: string; name: string; price: string }
  onSuccess?: () => void
  compact?: boolean
}

export default function BookingForm({
  initialService,
  onSuccess,
  compact = false,
}: BookingFormProps) {
  const { data: session, status } = useSession()
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string>()
  const [date, setDate] = useState<Date>()
  const [isCalendarOpen, setIsCalendarOpen] = useState(false)
  const [currency, setCurrency] = useState("BRL")
  const [phoneCountry, setPhoneCountry] = useState<PhoneCountry>("BR")
  const [phones, setPhones] = useState({ BR: "", ES: "" })
  const phoneConfig = phoneCountries[phoneCountry]
  const initialPrice = initialService
    ? maskCurrency(Number(initialService.price).toFixed(2))
    : ""
  const [price, setPrice] = useState(initialPrice)
  const prefix = initialService?.id ?? "booking"

  const handleBooking = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (isSaving || !session?.user) return
    if (!date) {
      setError("Selecione o dia do agendamento.")
      setIsCalendarOpen(true)
      return
    }
    const form = event.currentTarget
    const data = new FormData(form)
    setIsSaving(true)
    setError(undefined)
    try {
      await createBooking({
        customerName: String(data.get("customerName") ?? ""),
        customerPhone: formatInternationalPhone(
          phones[phoneCountry],
          phoneCountry,
        ),
        serviceName: String(data.get("serviceName") ?? ""),
        price: unmaskCurrency(price),
        currency: data.get("currency") === "EUR" ? "EUR" : "BRL",
        dateKey: String(data.get("dateKey") ?? ""),
        time: String(data.get("time") ?? ""),
        serviceId: initialService?.id,
      })
      toast.success("Agendamento registrado!")
      form.reset()
      setDate(undefined)
      setCurrency("BRL")
      setPhoneCountry("BR")
      setPhones({ BR: "", ES: "" })
      setPrice(initialPrice)
      onSuccess?.()
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Não foi possível registrar o agendamento. Tente novamente.",
      )
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Card>
      <CardContent className={compact ? "p-4" : "p-6 md:p-8"}>
        <form onSubmit={handleBooking} className="space-y-6">
          <fieldset
            disabled={isSaving}
            className={`grid min-w-0 gap-6 ${compact ? "" : "md:grid-cols-2"}`}
          >
            <legend className="mb-6 text-lg font-semibold">
              Dados do agendamento
            </legend>
            <div className="space-y-2">
              <Label htmlFor={`${prefix}-name`}>Nome do cliente</Label>
              <Input
                id={`${prefix}-name`}
                name="customerName"
                autoComplete="off"
                placeholder="Nome completo"
                maxLength={120}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`${prefix}-phone`}>Telefone</Label>
              <div className="flex gap-2">
                <Select
                  value={phoneCountry}
                  onValueChange={(value) => {
                    if (value === "BR" || value === "ES") setPhoneCountry(value)
                  }}
                  disabled={isSaving}
                >
                  <SelectTrigger
                    className="w-[104px] shrink-0 gap-2 px-2"
                    aria-label="Código do país do telefone"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="min-w-[104px]">
                    {(["BR", "ES"] as const).map((country) => (
                      <SelectItem
                        key={country}
                        value={country}
                        aria-label={`${phoneCountries[country].name} ${phoneCountries[country].dialCode}`}
                      >
                        <span className="flex items-center gap-2">
                          <CountryFlag country={country} />
                          {phoneCountries[country].dialCode}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  id={`${prefix}-phone`}
                  name="customerPhone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="off"
                  className="min-w-0 flex-1"
                  placeholder={phoneConfig.placeholder}
                  pattern={phoneConfig.pattern}
                  title={`Informe o telefone no formato ${phoneConfig.placeholder}`}
                  value={phones[phoneCountry]}
                  onChange={(event) => {
                    const phone = maskPhone(event.target.value, phoneCountry)
                    setPhones((current) => ({
                      ...current,
                      [phoneCountry]: phone,
                    }))
                  }}
                  required
                />
              </div>
            </div>
            <div className={compact ? "space-y-2" : "space-y-2 md:col-span-2"}>
              <Label htmlFor={`${prefix}-service`}>Serviço</Label>
              <Input
                id={`${prefix}-service`}
                name="serviceName"
                placeholder="Ex.: fechamento de braço"
                defaultValue={initialService?.name}
                maxLength={200}
                required
              />
            </div>
            <div className="min-w-0 space-y-2">
              <Label htmlFor={`${prefix}-date`}>Dia</Label>
              <input
                type="hidden"
                name="dateKey"
                value={date ? dayjs(date).format("YYYY-MM-DD") : ""}
              />
              <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                <PopoverTrigger asChild>
                  <Button
                    id={`${prefix}-date`}
                    type="button"
                    variant="outline"
                    disabled={isSaving}
                    className={cn(
                      "w-full justify-between px-3 text-left font-normal",
                      !date && "text-muted-foreground",
                    )}
                    aria-required="true"
                  >
                    <span>
                      {date
                        ? dayjs(date).format("DD/MM/YYYY")
                        : "Selecione uma data"}
                    </span>
                    <CalendarIcon
                      className="ml-2 h-4 w-4 shrink-0 text-muted-foreground"
                      aria-hidden="true"
                    />
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="start" className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={date}
                    defaultMonth={date}
                    onSelect={(selected) => {
                      setDate(selected)
                      setIsCalendarOpen(false)
                    }}
                    locale={ptBR}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div className="min-w-0 space-y-2">
              <Label htmlFor={`${prefix}-time`}>Horário</Label>
              <div className="relative min-w-0">
                <Input
                  id={`${prefix}-time`}
                  name="time"
                  type="time"
                  step="60"
                  className="relative box-border block min-w-0 max-w-full appearance-none pr-10 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-3 [&::-webkit-calendar-picker-indicator]:h-4 [&::-webkit-calendar-picker-indicator]:w-4 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0"
                  aria-describedby={`${prefix}-timezone`}
                  required
                />
                <ClockIcon
                  className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
              </div>
              <p
                id={`${prefix}-timezone`}
                className="text-xs text-muted-foreground"
              >
                Horário de Barcelona.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor={`${prefix}-price`}>Valor</Label>
              <Input
                id={`${prefix}-price`}
                name="price"
                inputMode="decimal"
                placeholder="0,00"
                value={price}
                onChange={(event) => setPrice(maskCurrency(event.target.value))}
                maxLength={14}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor={`${prefix}-currency`}>Moeda</Label>
              <Select
                name="currency"
                value={currency}
                onValueChange={setCurrency}
                disabled={isSaving}
              >
                <SelectTrigger id={`${prefix}-currency`}>
                  <SelectValue placeholder="Selecione a moeda" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="BRL">Real (R$)</SelectItem>
                  <SelectItem value="EUR">Euro (€)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </fieldset>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          {session?.user ? (
            <Button className="w-full" type="submit" disabled={isSaving}>
              {isSaving ? (
                <ButtonLoading label="Registrando" />
              ) : (
                "Registrar agendamento"
              )}
            </Button>
          ) : (
            <Dialog>
              <DialogTrigger asChild>
                <Button
                  type="button"
                  className="w-full"
                  disabled={status === "loading"}
                >
                  {status === "loading" ? (
                    <ButtonLoading label="Carregando" />
                  ) : (
                    "Entrar para registrar agendamento"
                  )}
                </Button>
              </DialogTrigger>
              <DialogContent>
                <SigInDialog />
              </DialogContent>
            </Dialog>
          )}
        </form>
      </CardContent>
    </Card>
  )
}
