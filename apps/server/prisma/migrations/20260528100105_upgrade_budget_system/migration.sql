/*
  Warnings:

  - You are about to drop the column `investigationId` on the `BudgetEstimate` table. All the data in the column will be lost.
  - You are about to drop the column `miscellaneous` on the `BudgetEstimate` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[routePlanId]` on the table `BudgetEstimate` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `distanceKm` to the `BudgetEstimate` table without a default value. This is not possible if the table is not empty.
  - Added the required column `durationDays` to the `BudgetEstimate` table without a default value. This is not possible if the table is not empty.
  - Added the required column `miscCost` to the `BudgetEstimate` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedAt` to the `BudgetEstimate` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `budgetCategory` on the `BudgetEstimate` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "VehicleType" AS ENUM ('TWO_WHEELER', 'HATCHBACK', 'SEDAN', 'SUV', 'LUXURY', 'BUS', 'TRAIN', 'FLIGHT');

-- CreateEnum
CREATE TYPE "TravelerType" AS ENUM ('BUDGET', 'MID_RANGE', 'LUXURY');

-- CreateEnum
CREATE TYPE "CityTier" AS ENUM ('TIER_1', 'TIER_2', 'TIER_3');

-- CreateEnum
CREATE TYPE "BudgetCategory" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'ULTRA');

-- DropForeignKey
ALTER TABLE "BudgetEstimate" DROP CONSTRAINT "BudgetEstimate_investigationId_fkey";

-- DropForeignKey
ALTER TABLE "BudgetEstimate" DROP CONSTRAINT "BudgetEstimate_routePlanId_fkey";

-- AlterTable
ALTER TABLE "BudgetEstimate" DROP COLUMN "investigationId",
DROP COLUMN "miscCost",
ADD COLUMN     "destinationTier" "CityTier" NOT NULL DEFAULT 'TIER_2',
ADD COLUMN     "distanceKm" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "durationDays" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "groupSize" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "hotelStarRating" INTEGER NOT NULL DEFAULT 3,
ADD COLUMN     "miscCost" DOUBLE PRECISION NOT NULL DEFAULT 0,
ADD COLUMN     "travelerType" "TravelerType" NOT NULL DEFAULT 'MID_RANGE',
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "vehicleType" "VehicleType" NOT NULL DEFAULT 'SEDAN',
DROP COLUMN "budgetCategory",
ADD COLUMN     "budgetCategory" "BudgetCategory" NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "BudgetEstimate_routePlanId_key" ON "BudgetEstimate"("routePlanId");

-- AddForeignKey
ALTER TABLE "BudgetEstimate" ADD CONSTRAINT "BudgetEstimate_routePlanId_fkey" FOREIGN KEY ("routePlanId") REFERENCES "RoutePlan"("id") ON DELETE CASCADE ON UPDATE CASCADE;
