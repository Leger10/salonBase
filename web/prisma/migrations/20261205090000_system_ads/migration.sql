-- Publicités système (super admin) diffusées sur les écrans publics.
--
-- Chaque salon choisit ce que diffuse son écran public :
--   - "salon"  : ses produits et ses publications (comportement d'avant) ;
--   - "system" : les publicités de la plateforme (table system_ads).
-- Un visiteur qui ouvre l'écran public sans avoir choisi de salon voit les
-- publicités système.

-- AlterTable
ALTER TABLE `tenants` ADD COLUMN `display_ad_source` VARCHAR(20) NULL DEFAULT 'salon';

-- CreateTable
CREATE TABLE `system_ads` (
    `id` CHAR(36) NOT NULL,
    `title` VARCHAR(255) NOT NULL,
    `description` TEXT NULL,
    `media_url` TEXT NOT NULL,
    `media_type` VARCHAR(20) NOT NULL DEFAULT 'video',
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `display_order` INTEGER NOT NULL DEFAULT 0,
    `created_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `idx_system_ads_active_order`(`is_active`, `display_order`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
