CREATE TABLE `ProductTag` (
    `productId` INTEGER NOT NULL,
    `label` VARCHAR(48) NOT NULL,

    INDEX `ProductTag_label_idx`(`label`),
    PRIMARY KEY (`productId`, `label`),
    CONSTRAINT `ProductTag_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `Product`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
