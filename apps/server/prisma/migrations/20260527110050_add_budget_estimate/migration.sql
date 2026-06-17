-- AlterTable
ALTER TABLE "WeatherSnapshot" ADD COLUMN     "feelsLike" DOUBLE PRECISION;

-- CreateTable
CREATE TABLE "BudgetEstimate" (
    "id" TEXT NOT NULL,
    "fuelCost" DOUBLE PRECISION NOT NULL,
    "hotelCost" DOUBLE PRECISION NOT NULL,
    "foodCost" DOUBLE PRECISION NOT NULL,
    "totalCost" DOUBLE PRECISION NOT NULL,
    "budgetCategory" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "routePlanId" TEXT NOT NULL,
    "investigationId" TEXT NOT NULL,

    CONSTRAINT "BudgetEstimate_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "BudgetEstimate" ADD CONSTRAINT "BudgetEstimate_routePlanId_fkey" FOREIGN KEY ("routePlanId") REFERENCES "RoutePlan"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BudgetEstimate" ADD CONSTRAINT "BudgetEstimate_investigationId_fkey" FOREIGN KEY ("investigationId") REFERENCES "Investigation"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
