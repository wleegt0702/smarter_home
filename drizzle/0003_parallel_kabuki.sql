ALTER TABLE `userPreferences` ADD `autoPurifierEnabled` int DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE `userPreferences` ADD `airQualityThreshold` int DEFAULT 50 NOT NULL;