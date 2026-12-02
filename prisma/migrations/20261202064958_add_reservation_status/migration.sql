/*
  Warnings:

  - Added the required column `status` to the `Reservation` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "ReservationStatus" AS ENUM ('PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED');


-- AlterTable
ALTER TABLE "Reservation" ADD COLUMN     "completed_at" TIMESTAMP(3),
ADD COLUMN     "status" "ReservationStatus" NOT NULL;

ALTER TABLE "Reservation"
ADD CONSTRAINT "Reservation_completed_at_check"
CHECK (
  (
    "status" = 'COMPLETED'
    AND "completed_at" IS NOT NULL
  )
  OR
  (
    "status" != 'COMPLETED'
    AND "completed_at" IS NULL
  )
);