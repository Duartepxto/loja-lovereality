-- CreateTable
CREATE TABLE `CustomerFavorite` (
    `userId` VARCHAR(64) NOT NULL,
    `productId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`userId`, `productId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `CustomerCartLine` (
    `userId` VARCHAR(64) NOT NULL,
    `variantId` INTEGER NOT NULL,
    `quantity` INTEGER UNSIGNED NOT NULL,
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`userId`, `variantId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `CustomerAddress` (
    `id` VARCHAR(36) NOT NULL,
    `userId` VARCHAR(64) NOT NULL,
    `recipient` VARCHAR(160) NOT NULL,
    `line` VARCHAR(240) NOT NULL,
    `postalCode` VARCHAR(24) NOT NULL,
    `city` VARCHAR(120) NOT NULL,
    `country` CHAR(2) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `CustomerAddress_userId_createdAt_idx`(`userId`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PrivacyRequest` (
    `userId` VARCHAR(64) NOT NULL,
    `requestedAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`userId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `StoreOrder` (
    `id` VARCHAR(36) NOT NULL,
    `attemptId` VARCHAR(36) NOT NULL,
    `userId` VARCHAR(64) NULL,
    `guestAccessHash` CHAR(64) NULL,
    `email` VARCHAR(254) NOT NULL,
    `recipient` VARCHAR(160) NOT NULL,
    `addressLine` VARCHAR(240) NOT NULL,
    `postalCode` VARCHAR(24) NOT NULL,
    `city` VARCHAR(120) NOT NULL,
    `country` CHAR(2) NOT NULL,
    `status` ENUM('PAID', 'PAYMENT_FAILED', 'CANCELLED', 'SHIPPED', 'DELIVERED') NOT NULL,
    `subtotalCents` INTEGER UNSIGNED NOT NULL,
    `shippingCents` INTEGER UNSIGNED NOT NULL,
    `totalCents` INTEGER UNSIGNED NOT NULL,
    `trackingCode` VARCHAR(100) NULL,
    `shippedAt` DATETIME(3) NULL,
    `deliveredAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `StoreOrder_attemptId_key`(`attemptId`),
    INDEX `StoreOrder_userId_createdAt_idx`(`userId`, `createdAt`),
    INDEX `StoreOrder_status_createdAt_idx`(`status`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `StoreOrderItem` (
    `id` VARCHAR(36) NOT NULL,
    `orderId` VARCHAR(36) NOT NULL,
    `sku` VARCHAR(150) NOT NULL,
    `productName` VARCHAR(160) NOT NULL,
    `size` VARCHAR(20) NOT NULL,
    `color` VARCHAR(32) NOT NULL,
    `quantity` INTEGER UNSIGNED NOT NULL,
    `priceCents` INTEGER UNSIGNED NOT NULL,

    INDEX `StoreOrderItem_orderId_idx`(`orderId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `OrderReturn` (
    `id` VARCHAR(36) NOT NULL,
    `orderId` VARCHAR(36) NOT NULL,
    `reason` VARCHAR(500) NOT NULL,
    `status` ENUM('REQUESTED', 'RECEIVED', 'REFUNDED', 'DECLINED') NOT NULL DEFAULT 'REQUESTED',
    `refundCents` INTEGER UNSIGNED NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `OrderReturn_orderId_createdAt_idx`(`orderId`, `createdAt`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `OrderReturnItem` (
    `returnId` VARCHAR(36) NOT NULL,
    `orderItemId` VARCHAR(36) NOT NULL,
    `quantity` INTEGER UNSIGNED NOT NULL,

    INDEX `OrderReturnItem_orderItemId_idx`(`orderItemId`),
    PRIMARY KEY (`returnId`, `orderItemId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `CustomerFavorite` ADD CONSTRAINT `CustomerFavorite_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `auth_user`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CustomerFavorite` ADD CONSTRAINT `CustomerFavorite_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `Product`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CustomerCartLine` ADD CONSTRAINT `CustomerCartLine_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `auth_user`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CustomerCartLine` ADD CONSTRAINT `CustomerCartLine_variantId_fkey` FOREIGN KEY (`variantId`) REFERENCES `ProductVariant`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CustomerAddress` ADD CONSTRAINT `CustomerAddress_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `auth_user`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PrivacyRequest` ADD CONSTRAINT `PrivacyRequest_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `auth_user`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `StoreOrder` ADD CONSTRAINT `StoreOrder_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `auth_user`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `StoreOrderItem` ADD CONSTRAINT `StoreOrderItem_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `StoreOrder`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `OrderReturn` ADD CONSTRAINT `OrderReturn_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `StoreOrder`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `OrderReturnItem` ADD CONSTRAINT `OrderReturnItem_returnId_fkey` FOREIGN KEY (`returnId`) REFERENCES `OrderReturn`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `OrderReturnItem` ADD CONSTRAINT `OrderReturnItem_orderItemId_fkey` FOREIGN KEY (`orderItemId`) REFERENCES `StoreOrderItem`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
