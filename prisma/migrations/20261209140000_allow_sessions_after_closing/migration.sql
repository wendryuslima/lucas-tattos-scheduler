ALTER TABLE "AvailabilitySettings"
    DROP CONSTRAINT "AvailabilitySettings_window_check";

ALTER TABLE "AvailabilitySettings"
    ADD CONSTRAINT "AvailabilitySettings_window_check" CHECK (
        "openingMinute" >= 0 AND "closingMinute" <= 1440
        AND "openingMinute" < "closingMinute"
        AND "durationMinutes" > 0
        AND "breakMinutes" >= 0
    );
