-- CreateTable
CREATE TABLE IF NOT EXISTS "UrlRedirect" (
    "id" TEXT NOT NULL,
    "sourcePath" TEXT NOT NULL,
    "destinationPath" TEXT NOT NULL,
    "statusCode" INTEGER NOT NULL DEFAULT 301,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "note" TEXT,
    "hitCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UrlRedirect_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "UrlRedirect_sourcePath_key" ON "UrlRedirect"("sourcePath");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "UrlRedirect_isActive_sourcePath_idx" ON "UrlRedirect"("isActive", "sourcePath");
