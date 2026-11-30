-- CreateTable
CREATE TABLE "Content" (
    "key" TEXT NOT NULL PRIMARY KEY,
    "data" JSONB NOT NULL,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Media" (
    "path" TEXT NOT NULL PRIMARY KEY,
    "w" INTEGER,
    "h" INTEGER,
    "size" INTEGER NOT NULL
);
