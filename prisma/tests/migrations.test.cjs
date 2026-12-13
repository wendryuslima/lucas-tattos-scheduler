const assert = require("node:assert/strict")
const { spawn, spawnSync } = require("node:child_process")
const { randomUUID } = require("node:crypto")
const { readFileSync, readdirSync } = require("node:fs")
const path = require("node:path")
const { setTimeout: delay } = require("node:timers/promises")
const { test } = require("node:test")

// No .env, host ports or host volumes: every run owns a disposable database.
const docker = (args, input) =>
  spawnSync("docker", args, { input, encoding: "utf8", timeout: 60000 })

test("tattoo scheduling migrations on PostgreSQL", async (t) => {
  const name = `tattoo-schema-test-${randomUUID()}`
  const started = docker([
    "run",
    "--detach",
    "--rm",
    "--name",
    name,
    "--env",
    `POSTGRES_PASSWORD=${randomUUID()}`,
    "postgres:16-alpine",
  ])
  assert.equal(started.status, 0, started.stderr || String(started.error))
  const container = started.stdout.trim()
  assert.match(container, /^[a-f0-9]{64}$/)

  const psqlArgs = [
    "exec",
    "--interactive",
    container,
    "psql",
    "-X",
    "-qAt",
    "-U",
    "postgres",
    "-d",
    "postgres",
    "-v",
    "ON_ERROR_STOP=1",
  ]
  const query = (sql) => {
    const result = docker(psqlArgs, sql)
    assert.equal(result.status, 0, result.stderr || String(result.error))
    return result.stdout.trim()
  }
  const rejected = (sql, constraint) => {
    const result = docker(psqlArgs, sql)
    assert.notEqual(result.status, 0)
    assert.ok(result.stderr.includes(constraint), result.stderr)
  }
  const slot = (id, start, end) => `
    INSERT INTO "AvailabilitySlot" ("id", "startsAt", "endsAt", "updatedAt")
    VALUES ('${id}', '2030-01-10 ${start}', '2030-01-10 ${end}', NOW());
  `
  const booking = (id, slotId = "morning") => `
    INSERT INTO "Booking" ("id", "userId", "serviceId", "slotId", "date", "updatedAt")
    SELECT '${id}', 'client', 'service', "id", "startsAt", NOW()
    FROM "AvailabilitySlot" WHERE "id" = '${slotId}';
  `
  const concurrentQuery = (sql) =>
    new Promise((resolve, reject) => {
      const child = spawn("docker", psqlArgs, { timeout: 15000 })
      let stderr = ""
      child.stdout.resume()
      child.stderr.on("data", (chunk) => {
        stderr += chunk
      })
      child.on("error", reject)
      child.on("close", (status) => resolve({ status, stderr }))
      child.stdin.end(sql)
    })

  try {
    let ready = false
    for (let attempt = 0; attempt < 40; attempt++) {
      // TCP becomes ready after the image's temporary initialization server exits.
      if (
        docker([
          "exec",
          container,
          "pg_isready",
          "-h",
          "127.0.0.1",
          "-U",
          "postgres",
        ]).status === 0
      ) {
        ready = true
        break
      }
      await delay(500)
    }
    assert.ok(ready, "PostgreSQL did not become ready")
    const migrationsDir = path.join(__dirname, "..", "migrations")
    const migrations = readdirSync(migrationsDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
      .sort()

    for (const migration of migrations) {
      if (migration === "20261208120000_add_tattoo_availability") {
        // Insert data using the old schema before applying the new migration.
        query(`
          INSERT INTO "User" ("id", "email", "updatedAt") VALUES
            ('client', 'client@example.test', NOW()), ('admin', 'admin@example.test', NOW());
          INSERT INTO "Barbershop" ("id", "name", "address", "description", "imageUrl", "updatedAt")
            VALUES ('studio', 'Studio', 'Address', 'Description', 'image', NOW());
          INSERT INTO "BarbershopService" ("id", "name", "description", "imageUrl", "price", "barbershopId")
            VALUES ('service', 'Tattoo', 'Description', 'image', 100, 'studio');
          INSERT INTO "Booking" ("id", "userId", "serviceId", "date", "updatedAt")
            VALUES ('legacy', 'client', 'service', '2024-10-01 12:00', NOW());
        `)
      }
      query(
        readFileSync(
          path.join(migrationsDir, migration, "migration.sql"),
          "utf8",
        ),
      )
    }

    await t.test(
      "preserves legacy details and accepts manual bookings without slots",
      () => {
        assert.equal(
          query(`SELECT "serviceName", "price", "currency", "customerPhone" IS NULL
          FROM "Booking" WHERE "id" = 'legacy';`),
          "Tattoo|100.00|BRL|t",
        )
        for (const currency of ["BRL", "EUR"]) {
          query(`INSERT INTO "Booking" ("id", "userId", "customerName", "customerPhone", "serviceName", "price", "currency", "date", "updatedAt")
          VALUES ('manual-${currency}', 'client', 'Manual client', '+351 912345678', 'Custom tattoo', 1250.50, '${currency}', '2030-01-07 02:17', NOW());`)
          assert.equal(
            query(`SELECT "customerName", "customerPhone", "serviceName", "price", "currency", "slotId" IS NULL, "serviceId" IS NULL
            FROM "Booking" WHERE "id" = 'manual-${currency}';`),
            `Manual client|+351 912345678|Custom tattoo|1250.50|${currency}|t|t`,
          )
        }
        rejected(
          `UPDATE "Booking" SET "price" = -1 WHERE "id" = 'manual-BRL';`,
          "Booking_price_nonnegative",
        )
        rejected(
          `UPDATE "Booking" SET "currency" = 'USD' WHERE "id" = 'manual-BRL';`,
          "BookingCurrency",
        )
      },
    )

    await t.test("failed booking rolls back the newly created slot", () => {
      rejected(
        `BEGIN;
        ${slot("rollback", "08:00", "09:00")}
        INSERT INTO "Booking" ("id", "userId", "slotId", "date", "updatedAt")
          VALUES ('failed', 'missing-user', 'rollback', '2030-01-10 08:00', NOW());
        COMMIT;`,
        "Booking_userId_fkey",
      )
      assert.equal(
        query(
          `SELECT count(*) FROM "AvailabilitySlot" WHERE "id" = 'rollback';`,
        ),
        "0",
      )
      query(`BEGIN;
        ${slot("rollback", "08:00", "09:00")}
        INSERT INTO "Booking" ("id", "userId", "slotId", "date", "updatedAt")
          VALUES ('without-service', 'client', 'rollback', '2030-01-10 08:00', NOW());
        COMMIT;`)
      assert.equal(
        query(
          `SELECT count(*) FROM "Booking" WHERE "id" = 'without-service' AND "serviceId" IS NULL;`,
        ),
        "1",
      )
      query(
        `DELETE FROM "Booking" WHERE "id" = 'without-service'; DELETE FROM "AvailabilitySlot" WHERE "id" = 'rollback';`,
      )
    })

    await t.test("stores the weekly availability with valid boundaries", () => {
      assert.equal(
        query(`SELECT "weekdays", "openingMinute", "closingMinute", "durationMinutes", "breakMinutes"
          FROM "AvailabilitySettings" WHERE "id" = 'studio';`),
        "{1,2,3,4,5,6}|600|1140|120|30",
      )
      rejected(
        `UPDATE "AvailabilitySettings" SET "openingMinute" = 1140
          WHERE "id" = 'studio';`,
        "AvailabilitySettings_window_check",
      )
      assert.equal(
        query(`UPDATE "AvailabilitySettings"
          SET "closingMinute" = 660, "breakMinutes" = 0
          WHERE "id" = 'studio'
          RETURNING "openingMinute", "closingMinute", "durationMinutes";`),
        "600|660|120",
      )
      query(`UPDATE "AvailabilitySettings"
        SET "closingMinute" = 1140, "breakMinutes" = 30
        WHERE "id" = 'studio';`)
      rejected(
        `UPDATE "AvailabilitySettings" SET "weekdays" = ARRAY[8]
          WHERE "id" = 'studio';`,
        "AvailabilitySettings_weekdays_check",
      )
    })

    await t.test(
      "preserves legacy reservations without inventing duration or completion",
      () => {
        assert.equal(
          query(`SELECT "status", "slotId" IS NULL, "date" = '2024-10-01 12:00'
        FROM "Booking" WHERE "id" = 'legacy';`),
          "CONFIRMED|t|t",
        )
      },
    )

    await t.test(
      "accepts adjacent slots and rejects invalid or overlapping intervals",
      () => {
        query(slot("morning", "09:00", "11:00"))
        query(slot("adjacent", "11:00", "12:00"))
        rejected(
          slot("empty", "13:00", "13:00"),
          "AvailabilitySlot_positive_duration",
        )
        rejected(
          slot("inverted", "15:00", "14:00"),
          "AvailabilitySlot_positive_duration",
        )
        rejected(
          slot("overlap", "10:00", "11:30"),
          "AvailabilitySlot_no_overlap",
        )
      },
    )

    await t.test("retired intervals allow a different session duration", () => {
      query(slot("old-duration", "16:00", "18:00"))
      rejected(
        slot("new-duration", "16:00", "17:00"),
        "AvailabilitySlot_no_overlap",
      )
      query(`UPDATE "AvailabilitySlot" SET "retiredAt" = NOW()
        WHERE "id" = 'old-duration';`)
      query(slot("new-duration", "16:00", "17:00"))
    })

    await t.test(
      "only one concurrent reservation can occupy a slot",
      async () => {
        const results = await Promise.all([
          concurrentQuery(
            `BEGIN; ${booking("first")} SELECT pg_sleep(1); COMMIT;`,
          ),
          concurrentQuery(
            `BEGIN; ${booking("second")} SELECT pg_sleep(1); COMMIT;`,
          ),
        ])
        assert.equal(results.filter((result) => result.status === 0).length, 1)
        assert.ok(
          results
            .find((result) => result.status !== 0)
            .stderr.includes("Booking_slotId_not_cancelled_key"),
        )
        assert.equal(
          query(`SELECT count(*) FROM "Booking" WHERE "slotId" = 'morning';`),
          "1",
        )
      },
    )

    await t.test("cancellation retains history and frees the slot", () => {
      rejected(
        `UPDATE "Booking" SET "status" = 'CANCELLED' WHERE "slotId" = 'morning';`,
        "Booking_cancellation_details",
      )
      query(`UPDATE "Booking" SET "status" = 'CANCELLED', "cancelledAt" = NOW(),
        "cancelledById" = 'admin', "cancellationReason" = 'Client request'
        WHERE "slotId" = 'morning';`)
      query(booking("replacement"))
      assert.equal(
        query(`SELECT count(*) FROM "Booking" WHERE "slotId" = 'morning';`),
        "2",
      )
      rejected(
        `UPDATE "Booking" SET "status" = 'CONFIRMED', "cancelledAt" = NULL,
        "cancelledById" = NULL, "cancellationReason" = NULL
        WHERE "status" = 'CANCELLED';`,
        "Booking_slotId_not_cancelled_key",
      )
    })

    await t.test(
      "completed and no-show reservations retain their historical slot",
      () => {
        for (const status of ["COMPLETED", "NO_SHOW"]) {
          query(
            `UPDATE "Booking" SET "status" = '${status}' WHERE "id" = 'replacement';`,
          )
          rejected(
            booking(`duplicate-${status}`),
            "Booking_slotId_not_cancelled_key",
          )
        }
      },
    )

    await t.test(
      "foreign keys preserve reserved slots and cancellation history",
      () => {
        rejected(
          `DELETE FROM "AvailabilitySlot" WHERE "id" = 'morning';`,
          "Booking_slotId_fkey",
        )
        query(`DELETE FROM "User" WHERE "id" = 'admin';`)
        assert.equal(
          query(`SELECT "cancelledById" IS NULL, "cancelledAt" IS NOT NULL,
        "cancellationReason" FROM "Booking" WHERE "status" = 'CANCELLED';`),
          "t|t|Client request",
        )
      },
    )
  } finally {
    const removed = docker(["rm", "--force", "--volumes", container])
    assert.equal(removed.status, 0, removed.stderr)
  }
})
