BEGIN;
ALTER TABLE "RedemptionRequest" ADD COLUMN "verificationId" TEXT
  REFERENCES "IdentityVerification"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
CREATE INDEX "RedemptionRequest_verificationId_status_idx" ON "RedemptionRequest"("verificationId","status");
CREATE TABLE "VerificationAdjustment" (
  "verificationId" TEXT NOT NULL REFERENCES "IdentityVerification"("id") ON DELETE RESTRICT ON UPDATE CASCADE,
  "adjustedAt" TIMESTAMPTZ(3) NOT NULL,
  "previousOutcome" TEXT NOT NULL,
  "outcome" TEXT NOT NULL,
  "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY ("verificationId","adjustedAt")
);
COMMIT;
