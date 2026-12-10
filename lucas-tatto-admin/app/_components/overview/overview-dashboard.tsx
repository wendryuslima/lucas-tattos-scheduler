"use client"

import { OverviewMetric } from "@/app/_components/overview/overview-metric"
import { TodayAgenda } from "@/app/_components/overview/today-agenda"
import { OverviewSkeleton } from "@/app/_components/skeletons/overview-skeleton"
import { useOverview } from "@/app/_hooks/use-overview"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import dayjs from "dayjs"
import "dayjs/locale/pt-br"
import { CalendarDays, CheckCheck } from "lucide-react"

export function OverviewDashboard() {
  const { data, isLoading, retry } = useOverview()

  if (isLoading) return <OverviewSkeleton />

  if (!data) {
    return (
      <Card role="alert" className="mt-8 p-6">
        <p>Não foi possível carregar os indicadores e a agenda de hoje.</p>
        <Button className="mt-4" variant="outline" onClick={retry}>
          Tentar novamente
        </Button>
      </Card>
    )
  }

  return (
    <div className="mt-8" aria-live="polite">
      <div className="text-text-secondary mb-6 flex items-start gap-2 border-b border-border pb-6 text-xs">
        <CalendarDays
          aria-hidden="true"
          className="size-4 shrink-0"
          strokeWidth={1.5}
        />
        <time dateTime={data.today} className="capitalize">
          {dayjs(data.today)
            .locale("pt-br")
            .format("dddd, D [de] MMMM [de] YYYY")}
        </time>
      </div>
      <section
        aria-label="Indicadores do mês"
        className="grid grid-cols-2 divide-x divide-border overflow-hidden rounded-lg border border-border bg-panel"
      >
        <OverviewMetric
          label="Agendamentos do mês"
          value={data.monthBookings}
          icon={CalendarDays}
          unit="sessões"
          description="Seu mês, em movimento"
          showArrow
        />
        <OverviewMetric
          label="Atendimentos concluídos"
          value={data.monthCompleted}
          icon={CheckCheck}
          unit="neste mês"
          description="Histórias que já viraram arte"
        />
      </section>
      {data.undatedCompleted > 0 && (
        <p className="mt-3 text-xs leading-relaxed text-pending">
          {`${data.undatedCompleted} ${data.undatedCompleted === 1 ? "atendimento antigo sem data de conclusão não está incluído" : "atendimentos antigos sem data de conclusão não estão incluídos"} neste total.`}
        </p>
      )}
      <TodayAgenda today={data.today} bookings={data.todayBookings} />
    </div>
  )
}
