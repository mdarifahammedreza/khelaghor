-- Prisma schema cannot express a partial unique index, so it is written by hand here.
-- One active booking per turf + date + hour. CANCELLED rows are ignored, so a cancelled slot can be booked again.
-- Two parallel requests for the same slot: the database lets only one insert succeed (the other gets P2002 -> 409).
CREATE UNIQUE INDEX "booking_no_double"
ON "Booking" ("turfId", "date", "startHour")
WHERE "status" <> 'CANCELLED';
