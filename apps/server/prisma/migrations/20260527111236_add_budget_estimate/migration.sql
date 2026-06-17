/*
  Warnings:

  - Added the required column `miscellaneous` to the `BudgetEstimate` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "BudgetEstimate" ADD COLUMN     "miscCost" DOUBLE PRECISION NOT NULL DEFAULT 0;
