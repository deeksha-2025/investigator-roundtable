/*
  Warnings:

  - Added the required column `perPersonCost` to the `BudgetEstimate` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "BudgetEstimate" ADD COLUMN     "currency" TEXT NOT NULL DEFAULT 'INR',
ADD COLUMN     "perPersonCost" DOUBLE PRECISION NOT NULL DEFAULT 0;
