import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { randomUUID } from "node:crypto"
import { readFileSync, readdirSync } from "node:fs"
import { resolve } from "node:path"
import { test } from "node:test"
import { setTimeout as delay } from "node:timers/promises"
import {
  monthBookingsQuery,
  todayBookingsQuery,
} from "../app/_lib/overview-queries"

test(
  "overview queries and completion migration on PostgreSQL",
  { timeout: 120000 },
  async () => {
    const docker = (args: string[], input?: string) => {
      const result = spawnSync("docker", args, {
        input,
        encoding: "utf8",
        timeout: 60000,
      })
      assert.equal(result.status, 0, result.stderr || String(result.error))
      return result.stdout.trim()
    }
    const container = docker([
      "run",
      "--detach",
      "--rm",
      "--name",
      `overview-test-${randomUUID()}`,
      "--env",
      `POSTGRES_PASSWORD=${randomUUID()}`,
      "postgres:16-alpine",
    ])
    assert.match(container, /^[a-f0-9]{64}$/)
    const query = (sql: string) =>
      docker(
        [
          "exec",
          "--interactive",
          container,
          "psql",
          "-X",
          "-qAt",
          "-U",
          "postgres",
          "-v",
          "ON_ERROR_STOP=1",
        ],
        sql,
      )
    const rows = (sql: string, values: string[]) => {
      const output =
        query(`PREPARE overview_query AS SELECT row_to_json(result) FROM (${sql}) result;
      EXECUTE overview_query(${values.map((value) => `'${value.replaceAll("'", "''")}'`).join(",")});`)
      return output ? output.split(/\r?\n/).map((row) => JSON.parse(row)) : []
    }
    const insertBooking = (
      id: string,
      date: string,
      status = "CONFIRMED",
      completedAt: string | null = null,
    ) =>
      query(`
    INSERT INTO "Booking" ("id", "userId", "date", "status", "completedAt", "cancelledAt", "updatedAt")
    VALUES ('${id}', 'client', '${date}', '${status}', ${completedAt ? `'${completedAt}'` : "NULL"},
      ${status === "CANCELLED" ? "CURRENT_TIMESTAMP" : "NULL"}, CURRENT_TIMESTAMP);
  `)

    try {
      let ready = false
      for (let attempt = 0; attempt < 40; attempt++) {
        const result = spawnSync(
          "docker",
          [
            "exec",
            container,
            "pg_isready",
            "-h",
            "127.0.0.1",
            "-U",
            "postgres",
          ],
          { timeout: 5000 },
        )
        if (result.status === 0) {
          ready = true
          break
        }
        await delay(500)
      }
      assert.ok(ready, "PostgreSQL did not become ready")
      const migrations = resolve(import.meta.dirname, "../../prisma/migrations")
      for (const migration of readdirSync(migrations, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .sort((a, b) => a.name.localeCompare(b.name))) {
        if (migration.name === "20261210120000_add_booking_completion_date") {
          query(`INSERT INTO "User" ("id", "email", "updatedAt") VALUES ('client', 'client@example.test', CURRENT_TIMESTAMP);
          INSERT INTO "Booking" ("id", "userId", "date", "status", "updatedAt")
          VALUES ('legacy', 'client', '2026-12-10 13:00', 'COMPLETED', CURRENT_TIMESTAMP);`)
        }
        query(
          readFileSync(
            resolve(migrations, migration.name, "migration.sql"),
            "utf8",
          ),
        )
      }

      assert.equal(
        query(
          `SELECT "completedAt" IS NULL FROM "Booking" WHERE "id" = 'legacy'`,
        ),
        "t",
      )
      query(
        `UPDATE "Booking" SET "notes" = 'Edited history' WHERE "id" = 'legacy'`,
      )
      assert.equal(
        query(
          `SELECT "completedAt" IS NULL FROM "Booking" WHERE "id" = 'legacy'`,
        ),
        "t",
      )

      const month = ["2026-12-01T03:00:00Z", "2027-01-01T03:00:00Z"]
      query(`DELETE FROM "Booking"`)
      assert.deepEqual(rows(monthBookingsQuery, month), [{ count: 0 }])
      assert.deepEqual(rows(todayBookingsQuery, month), [])

      insertBooking("before-month", "2026-12-01 02:59:59.999")
      insertBooking("month-start", "2026-12-01 03:00:00")
      insertBooking("month-end", "2027-01-01 02:59:59.999")
      insertBooking("after-month", "2027-01-01 03:00:00")
      insertBooking("cancelled", "2026-12-10 13:00", "CANCELLED")
      insertBooking("no-show", "2026-12-10 14:00", "NO_SHOW")
      insertBooking(
        "completed-this-month",
        "2026-11-10 13:00",
        "COMPLETED",
        "2026-12-01 03:00:00",
      )
      insertBooking(
        "completed-next-month",
        "2026-12-10 15:00",
        "COMPLETED",
        "2027-01-01 03:00:00",
      )
      insertBooking(
        "completed-before-month",
        "2026-12-10 16:00",
        "COMPLETED",
        "2026-12-01 02:59:59.999",
      )
      insertBooking(
        "completed-month-end",
        "2026-11-10 13:00",
        "COMPLETED",
        "2027-01-01 02:59:59.999",
      )
      query(`INSERT INTO "Booking" ("id", "userId", "date", "updatedAt")
      SELECT 'bulk-' || number, 'client', '2026-12-15 12:00'::timestamp, CURRENT_TIMESTAMP
      FROM generate_series(1, 150) number;`)
      assert.deepEqual(rows(monthBookingsQuery, month), [{ count: 156 }])

      insertBooking("before-day", "2026-12-10 02:59:59.999")
      insertBooking("day-start", "2026-12-10 03:00")
      insertBooking("day-end", "2026-12-11 02:59:59.999")
      insertBooking("after-day", "2026-12-11 03:00")
      const today = rows(todayBookingsQuery, [
        "2026-12-10T03:00:00Z",
        "2026-12-11T03:00:00Z",
      ])
      assert.deepEqual(
        today.map((booking) => booking.id),
        [
          "day-start",
          "cancelled",
          "no-show",
          "completed-next-month",
          "completed-before-month",
          "day-end",
        ],
      )
      assert.deepEqual(
        today.every((booking) => !("status" in booking)),
        true,
      )

      query(`UPDATE "User" SET "name" = 'Registering user' WHERE "id" = 'client';
        UPDATE "Booking" SET "customerName" = 'Manual customer', "customerPhone" = '+351 912345678',
          "serviceName" = 'Custom tattoo', "price" = 1234.56, "currency" = 'EUR'
        WHERE "id" = 'day-start';`)
      const manual = rows(todayBookingsQuery, [
        "2026-12-10T03:00:00Z",
        "2026-12-11T03:00:00Z",
      ])[0]
      assert.equal(manual.customerName, "Manual customer")
      assert.equal(manual.customerPhone, "+351 912345678")
      assert.equal(manual.serviceName, "Custom tattoo")
      assert.equal(manual.price, 1234.56)
      assert.equal(manual.currency, "EUR")
      assert.equal(manual.endsAt, null)

      query(
        `SET TIME ZONE 'Asia/Tokyo'; UPDATE "Booking" SET "status" = 'COMPLETED' WHERE "id" = 'day-start'`,
      )
      assert.equal(
        query(`SELECT ABS(EXTRACT(EPOCH FROM ((statement_timestamp() AT TIME ZONE 'UTC') - "completedAt"))) < 30
      FROM "Booking" WHERE "id" = 'day-start'`),
        "t",
      )
      const completion = query(
        `SELECT "completedAt" FROM "Booking" WHERE "id" = 'day-start'`,
      )
      query(
        `UPDATE "Booking" SET "notes" = 'Edited', "updatedAt" = CURRENT_TIMESTAMP WHERE "id" = 'day-start'`,
      )
      assert.equal(
        query(`SELECT "completedAt" FROM "Booking" WHERE "id" = 'day-start'`),
        completion,
      )
      query(
        `UPDATE "Booking" SET "status" = 'CONFIRMED' WHERE "id" = 'day-start'`,
      )
      assert.equal(
        query(
          `SELECT "completedAt" IS NULL FROM "Booking" WHERE "id" = 'day-start'`,
        ),
        "t",
      )
    } finally {
      docker(["rm", "--force", "--volumes", container])
    }
  },
)
