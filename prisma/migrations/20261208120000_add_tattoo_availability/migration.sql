BEGIN;

CREATE TYPE "BookingStatus" AS ENUM ('CONFIRMED', 'CANCELLED', 'COMPLETED', 'NO_SHOW');

CREATE TABLE "AvailabilitySlot" (
    "id" TEXT NOT NULL,
    "startsAt" TIMESTAMP(3) NOT NULL,
    "endsAt" TIMESTAMP(3) NOT NULL,
    "blockedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AvailabilitySlot_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "AvailabilitySlot_positive_duration" CHECK ("endsAt" > "startsAt"),
    -- Single professional: even different services share the same calendar.
    -- [start, end) permits adjacent slots. Blocking does not erase the interval.
    CONSTRAINT "AvailabilitySlot_no_overlap" EXCLUDE USING gist (
        tsrange("startsAt", "endsAt", '[)') WITH &&
    )
);

-- Preserve all existing reservations, without guessing their duration or outcome.
ALTER TABLE "Booking"
    ADD COLUMN "slotId" TEXT,
    ADD COLUMN "status" "BookingStatus" NOT NULL DEFAULT 'CONFIRMED',
    ADD COLUMN "notes" TEXT,
    ADD COLUMN "cancelledAt" TIMESTAMP(3),
    ADD COLUMN "cancelledById" TEXT,
    ADD COLUMN "cancellationReason" TEXT;

ALTER TABLE "Booking"
    ADD CONSTRAINT "Booking_slotId_fkey"
        FOREIGN KEY ("slotId") REFERENCES "AvailabilitySlot"("id")
        ON DELETE RESTRICT ON UPDATE CASCADE,
    ADD CONSTRAINT "Booking_cancelledById_fkey"
        FOREIGN KEY ("cancelledById") REFERENCES "User"("id")
        ON DELETE SET NULL ON UPDATE CASCADE,
    ADD CONSTRAINT "Booking_cancellation_details" CHECK (
        ("status" = 'CANCELLED' AND "cancelledAt" IS NOT NULL)
        OR
        ("status" <> 'CANCELLED' AND "cancelledAt" IS NULL
            AND "cancelledById" IS NULL AND "cancellationReason" IS NULL)
    );

CREATE INDEX "AvailabilitySlot_startsAt_idx" ON "AvailabilitySlot"("startsAt");
CREATE INDEX "Booking_slotId_idx" ON "Booking"("slotId");
CREATE INDEX "Booking_userId_status_date_idx" ON "Booking"("userId", "status", "date");
CREATE INDEX "Booking_status_date_idx" ON "Booking"("status", "date");
CREATE INDEX "Booking_cancelledById_idx" ON "Booking"("cancelledById");

-- PostgreSQL enforces this even for concurrent inserts. Cancelled bookings
-- retain their slot and history, while allowing a new reservation for that slot.
-- COMPLETED and NO_SHOW still occupy the historical slot.
CREATE UNIQUE INDEX "Booking_slotId_not_cancelled_key" ON "Booking"("slotId")
    WHERE "slotId" IS NOT NULL AND "status" <> 'CANCELLED';

COMMIT;
