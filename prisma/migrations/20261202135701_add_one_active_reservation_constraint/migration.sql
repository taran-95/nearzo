CREATE UNIQUE INDEX "Reservation_one_active_per_user_offer"
ON "Reservation" ("userId", "offerId")
WHERE "status" NOT IN ('CANCELLED', 'COMPLETED');
