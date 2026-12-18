-- CreateTable
CREATE TABLE "cities" (
    "id" TEXT NOT NULL,
    "owner" TEXT NOT NULL,
    "repo" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "description" TEXT,
    "stars" INTEGER NOT NULL,
    "defaultBranch" TEXT NOT NULL,
    "headSha" TEXT NOT NULL,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "analyzedAt" TIMESTAMP(3) NOT NULL,
    "checkedAt" TIMESTAMP(3) NOT NULL,
    "files" INTEGER NOT NULL,
    "folders" INTEGER NOT NULL,
    "totalSize" INTEGER NOT NULL,
    "commitsAnalyzed" INTEGER NOT NULL,
    "commitsSkipped" INTEGER NOT NULL,
    "windowFrom" TIMESTAMP(3),
    "windowTo" TIMESTAMP(3),
    "worldW" DOUBLE PRECISION NOT NULL,
    "worldD" DOUBLE PRECISION NOT NULL,
    "districts" JSONB NOT NULL,
    "buildings" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rate_limits" (
    "id" SERIAL NOT NULL,
    "ipHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "rate_limits_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "cities_featured_idx" ON "cities"("featured");

-- CreateIndex
CREATE UNIQUE INDEX "cities_owner_repo_key" ON "cities"("owner", "repo");

-- CreateIndex
CREATE INDEX "rate_limits_ipHash_createdAt_idx" ON "rate_limits"("ipHash", "createdAt");

-- CreateIndex
CREATE INDEX "rate_limits_createdAt_idx" ON "rate_limits"("createdAt");
