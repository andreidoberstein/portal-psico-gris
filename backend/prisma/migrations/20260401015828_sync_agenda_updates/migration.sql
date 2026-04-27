-- AlterTable
ALTER TABLE "Appointment" ADD COLUMN     "description" TEXT,
ALTER COLUMN "duration" SET DEFAULT 60;
