-- CreateEnum
CREATE TYPE "SlotType" AS ENUM ('MORNING', 'AFTERNOON', 'EVENING');

-- CreateEnum
CREATE TYPE "StopCategory" AS ENUM ('SIGHTSEEING', 'FOOD', 'ACCOMMODATION', 'TRANSPORT', 'ACTIVITY', 'REST', 'SHOPPING', 'CUSTOM');

-- CreateTable
CREATE TABLE "Itinerary" (
    "id" TEXT NOT NULL,
    "routePlanId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT,
    "totalDays" INTEGER NOT NULL,
    "startDate" TIMESTAMP(3),
    "endDate" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Itinerary_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ItineraryDay" (
    "id" TEXT NOT NULL,
    "itineraryId" TEXT NOT NULL,
    "dayNumber" INTEGER NOT NULL,
    "date" TIMESTAMP(3),
    "title" TEXT NOT NULL,
    "summary" TEXT,
    "morningNote" TEXT,
    "afternoonNote" TEXT,
    "eveningNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ItineraryDay_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ItinerarySlot" (
    "id" TEXT NOT NULL,
    "dayId" TEXT NOT NULL,
    "slot" "SlotType" NOT NULL,
    "order" INTEGER NOT NULL,
    "placeName" TEXT NOT NULL,
    "placeAddress" TEXT,
    "category" "StopCategory" NOT NULL DEFAULT 'SIGHTSEEING',
    "duration" INTEGER,
    "notes" TEXT,
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ItinerarySlot_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Itinerary_routePlanId_key" ON "Itinerary"("routePlanId");

-- CreateIndex
CREATE UNIQUE INDEX "ItineraryDay_itineraryId_dayNumber_key" ON "ItineraryDay"("itineraryId", "dayNumber");

-- CreateIndex
CREATE UNIQUE INDEX "ItinerarySlot_dayId_slot_order_key" ON "ItinerarySlot"("dayId", "slot", "order");

-- AddForeignKey
ALTER TABLE "Itinerary" ADD CONSTRAINT "Itinerary_routePlanId_fkey" FOREIGN KEY ("routePlanId") REFERENCES "RoutePlan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ItineraryDay" ADD CONSTRAINT "ItineraryDay_itineraryId_fkey" FOREIGN KEY ("itineraryId") REFERENCES "Itinerary"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ItinerarySlot" ADD CONSTRAINT "ItinerarySlot_dayId_fkey" FOREIGN KEY ("dayId") REFERENCES "ItineraryDay"("id") ON DELETE CASCADE ON UPDATE CASCADE;
