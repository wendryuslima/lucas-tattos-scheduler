export const monthBookingsQuery = `
  SELECT COUNT(*)::integer AS "count"
  FROM "Booking"
  WHERE "date" >= ($1::timestamptz AT TIME ZONE 'UTC')
    AND "date" < ($2::timestamptz AT TIME ZONE 'UTC')
`

export const todayBookingsQuery = `
  SELECT b."id", b."date" AT TIME ZONE 'UTC' AS "date",
    slot."endsAt" AT TIME ZONE 'UTC' AS "endsAt",
    customer."name" AS "customerName", service."name" AS "serviceName"
  FROM "Booking" b
  JOIN "User" customer ON customer."id" = b."userId"
  LEFT JOIN "AvailabilitySlot" slot ON slot."id" = b."slotId"
  LEFT JOIN "BarbershopService" service ON service."id" = b."serviceId"
  WHERE b."date" >= ($1::timestamptz AT TIME ZONE 'UTC')
    AND b."date" < ($2::timestamptz AT TIME ZONE 'UTC')
  ORDER BY b."date" ASC, b."id" ASC
`
