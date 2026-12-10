BEGIN;

ALTER TABLE "Booking" ADD COLUMN "completedAt" TIMESTAMP(3);

CREATE INDEX "Booking_date_idx" ON "Booking"("date");
CREATE INDEX "Booking_status_completedAt_idx" ON "Booking"("status", "completedAt");

CREATE FUNCTION set_booking_completed_at() RETURNS trigger AS $$
BEGIN
    IF NEW."status" <> 'COMPLETED' THEN
        NEW."completedAt" := NULL;
    ELSIF TG_OP = 'INSERT' THEN
        NEW."completedAt" := COALESCE(NEW."completedAt", statement_timestamp() AT TIME ZONE 'UTC');
    ELSIF OLD."status" <> 'COMPLETED' THEN
        NEW."completedAt" := COALESCE(NEW."completedAt", statement_timestamp() AT TIME ZONE 'UTC');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER "Booking_set_completed_at"
    BEFORE INSERT OR UPDATE ON "Booking"
    FOR EACH ROW EXECUTE FUNCTION set_booking_completed_at();

COMMIT;
