-- AlterTable
ALTER TABLE "User" ADD COLUMN     "sellerProfileId" TEXT,
ADD COLUMN     "shipperProfileId" TEXT;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_sellerProfileId_fkey" FOREIGN KEY ("sellerProfileId") REFERENCES "SellerProfile"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_shipperProfileId_fkey" FOREIGN KEY ("shipperProfileId") REFERENCES "ShipperProfile"("id") ON DELETE SET NULL ON UPDATE CASCADE;
