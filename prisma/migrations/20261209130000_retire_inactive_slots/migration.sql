ALTER TABLE "AvailabilitySlot" ADD COLUMN "retiredAt" TIMESTAMP(3);

ALTER TABLE "AvailabilitySlot" DROP CONSTRAINT "AvailabilitySlot_no_overlap";

ALTER TABLE "AvailabilitySlot"
    ADD CONSTRAINT "AvailabilitySlot_no_overlap" EXCLUDE USING gist (
        tsrange("startsAt", "endsAt", '[)') WITH &&
    ) WHERE ("retiredAt" IS NULL);
