CREATE TABLE "AvailabilitySettings" (
    "id" TEXT NOT NULL DEFAULT 'studio',
    "weekdays" INTEGER[] NOT NULL DEFAULT ARRAY[1, 2, 3, 4, 5, 6],
    "openingMinute" INTEGER NOT NULL DEFAULT 600,
    "closingMinute" INTEGER NOT NULL DEFAULT 1140,
    "durationMinutes" INTEGER NOT NULL DEFAULT 120,
    "breakMinutes" INTEGER NOT NULL DEFAULT 30,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AvailabilitySettings_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "AvailabilitySettings_weekdays_check" CHECK (
        cardinality("weekdays") BETWEEN 1 AND 7
        AND "weekdays" <@ ARRAY[1, 2, 3, 4, 5, 6, 7]
    ),
    CONSTRAINT "AvailabilitySettings_window_check" CHECK (
        "openingMinute" >= 0 AND "closingMinute" <= 1440
        AND "openingMinute" < "closingMinute"
        AND "durationMinutes" > 0
        AND "breakMinutes" >= 0
        AND "openingMinute" + "durationMinutes" <= "closingMinute"
    )
);

INSERT INTO "AvailabilitySettings" ("id") VALUES ('studio');
