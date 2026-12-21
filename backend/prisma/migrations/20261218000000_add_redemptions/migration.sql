CREATE TYPE "UserRole" AS ENUM ('PLAYER', 'STAFF', 'ADMIN');
CREATE TYPE "RedemptionStatus" AS ENUM (
    'PENDING_VERIFICATION', 'ELIGIBILITY_CHECK', 'STAFF_REVIEW', 'APPROVED',
    'REJECTED', 'BLOCKED', 'PAID'
);

ALTER TABLE "User" ADD COLUMN "role" "UserRole" NOT NULL DEFAULT 'PLAYER';

CREATE TABLE "RedemptionRequest" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "amount" DECIMAL(20,8) NOT NULL,
    "idempotencyKey" TEXT NOT NULL,
    "status" "RedemptionStatus" NOT NULL,
    "verificationOutcomeSnapshot" TEXT NOT NULL,
    "blockReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "reviewedBy" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "reviewNote" TEXT,
    CONSTRAINT "RedemptionRequest_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "RedemptionRequest_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE TABLE "RedemptionAudit" (
    "id" TEXT NOT NULL,
    "redemptionId" TEXT NOT NULL,
    "actorUserId" TEXT NOT NULL,
    "fromStatus" "RedemptionStatus",
    "toStatus" "RedemptionStatus" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "RedemptionAudit_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "RedemptionAudit_redemptionId_fkey" FOREIGN KEY ("redemptionId") REFERENCES "RedemptionRequest"("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "RedemptionRequest_userId_idempotencyKey_key" ON "RedemptionRequest"("userId", "idempotencyKey");
CREATE INDEX "RedemptionRequest_userId_createdAt_idx" ON "RedemptionRequest"("userId", "createdAt");
CREATE INDEX "RedemptionRequest_status_createdAt_idx" ON "RedemptionRequest"("status", "createdAt");
CREATE INDEX "RedemptionAudit_redemptionId_createdAt_idx" ON "RedemptionAudit"("redemptionId", "createdAt");
