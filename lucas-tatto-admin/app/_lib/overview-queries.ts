export const monthBookingsQuery = `
  SELECT COUNT(*)::integer AS "count"
  FROM "Booking"
  WHERE "date" >= ($1::timestamptz AT TIME ZONE 'UTC')
    AND "date" < ($2::timestamptz AT TIME ZONE 'UTC')
`

export const todayBookingsQuery = `
  SELECT b."id", b."date" AT TIME ZONE 'UTC' AS "date",
    slot."endsAt" AT TIME ZONE 'UTC' AS "endsAt",
    COALESCE(b."customerName", customer."name") AS "customerName",
    b."customerPhone",
    COALESCE(b."serviceName", service."name") AS "serviceName",
    COALESCE(b."price", service."price") AS "price", b."currency"
  FROM "Booking" b
  JOIN "User" customer ON customer."id" = b."userId"
  LEFT JOIN "AvailabilitySlot" slot ON slot."id" = b."slotId"
  LEFT JOIN "BarbershopService" service ON service."id" = b."serviceId"
  WHERE b."date" >= ($1::timestamptz AT TIME ZONE 'UTC')
    AND b."date" < ($2::timestamptz AT TIME ZONE 'UTC')
  ORDER BY b."date" ASC, b."id" ASC
`
