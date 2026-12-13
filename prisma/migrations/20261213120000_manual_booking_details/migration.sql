BEGIN;

CREATE TYPE "BookingCurrency" AS ENUM ('BRL', 'EUR');

ALTER TABLE "Booking"
    ADD COLUMN "customerName" TEXT,
    ADD COLUMN "customerPhone" TEXT,
    ADD COLUMN "serviceName" TEXT,
    ADD COLUMN "price" DECIMAL(10, 2),
    ADD COLUMN "currency" "BookingCurrency" NOT NULL DEFAULT 'BRL',
    ADD CONSTRAINT "Booking_price_nonnegative" CHECK ("price" >= 0);

UPDATE "Booking" b SET "customerName" = customer."name"
FROM "User" customer WHERE customer."id" = b."userId";

UPDATE "Booking" b
SET "serviceName" = service."name", "price" = service."price"
FROM "BarbershopService" service WHERE service."id" = b."serviceId";

COMMIT;
