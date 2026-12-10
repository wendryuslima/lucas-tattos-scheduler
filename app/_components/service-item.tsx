"use client"

import type { Barbershop, BarbershopService } from "@prisma/client"
import { useSession } from "next-auth/react"
import { useState } from "react"
import { Dialog, DialogContent } from "./ui/dialog"
import ServiceBookingSheet from "./service-booking-sheet"
import ServiceCardItem from "./service-card-item"
import SignInDialog from "./sign-in-dialog"

interface ServiceItemProps {
  service: BarbershopService
  barbershop: Pick<Barbershop, "name">
}

const ServiceItem = ({ service, barbershop }: ServiceItemProps) => {
  const { data: session } = useSession()
  const [isSignInOpen, setIsSignInOpen] = useState(false)
  const [isBookingOpen, setIsBookingOpen] = useState(false)

  const handleReserveClick = () => {
    if (session?.user) {
      setIsBookingOpen(true)
      return
    }

    setIsSignInOpen(true)
  }

  return (
    <>
      <ServiceCardItem service={service} onReserveClick={handleReserveClick} />
      <ServiceBookingSheet
        service={service}
        barbershop={barbershop}
        open={isBookingOpen}
        onOpenChange={setIsBookingOpen}
      />
      <Dialog open={isSignInOpen} onOpenChange={setIsSignInOpen}>
        <DialogContent className="w-[90%]">
          <SignInDialog />
        </DialogContent>
      </Dialog>
    </>
  )
}

export default ServiceItem
