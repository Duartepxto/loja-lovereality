CREATE TABLE `ProductSizeMeasurement` (
    `productId` INTEGER NOT NULL,
    `size` VARCHAR(20) NOT NULL,
    `values` JSON NOT NULL,
    `isDemo` BOOLEAN NOT NULL DEFAULT false,

    PRIMARY KEY (`productId`, `size`),
    CONSTRAINT `ProductSizeMeasurement_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `Product`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
