/*
  Warnings:

  - The `status` column on the `Investigation` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- CreateEnum
CREATE TYPE "InvestigationStatus" AS ENUM ('ACTIVE', 'ARCHIVED', 'COMPLETED');

-- DropForeignKey
ALTER TABLE "WeatherSnapshot" DROP CONSTRAINT "WeatherSnapshot_routePlanId_fkey";

-- AlterTable
ALTER TABLE "Investigation" DROP COLUMN "status",
ADD COLUMN     "status" "InvestigationStatus" NOT NULL DEFAULT 'ACTIVE';

-- AddForeignKey
ALTER TABLE "WeatherSnapshot" ADD CONSTRAINT "WeatherSnapshot_routePlanId_fkey" FOREIGN KEY ("routePlanId") REFERENCES "RoutePlan"("id") ON DELETE CASCADE ON UPDATE CASCADE;
