CREATE TABLE "LocationCheck" (
  "id" TEXT PRIMARY KEY,
  "userId" TEXT,
  "checkpoint" TEXT NOT NULL,
  "decision" TEXT NOT NULL,
  "jurisdiction" TEXT,
  "transactionId" TEXT,
  "ruleVersion" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "LocationCheck_userId_createdAt_idx" ON "LocationCheck"("userId","createdAt");
