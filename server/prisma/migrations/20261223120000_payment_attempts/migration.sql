-- DropIndex
DROP INDEX "Payment_bookingId_key";

-- AlterTable
ALTER TABLE "Payment" ADD COLUMN     "bankTranId" TEXT,
ADD COLUMN     "reviewNote" TEXT,
ADD COLUMN     "sessionKey" TEXT;

-- CreateIndex
CREATE INDEX "Payment_bookingId_idx" ON "Payment"("bookingId");

