/*
  Warnings:

  - Made the column `phone` on table `Patient` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "Patient" ADD COLUMN     "age" INTEGER,
ADD COLUMN     "city" TEXT,
ADD COLUMN     "serviceType" TEXT NOT NULL DEFAULT 'PRESENCIAL',
ADD COLUMN     "state" TEXT NOT NULL DEFAULT 'RS',
ALTER COLUMN "phone" SET NOT NULL;
