ALTER TABLE `userPreferences` ADD `targetAcTemp` int DEFAULT 24 NOT NULL;--> statement-breakpoint
ALTER TABLE `userPreferences` ADD `arriveHomeTime` varchar(5) DEFAULT '18:00' NOT NULL;--> statement-breakpoint
ALTER TABLE `userPreferences` ADD `preCoolingEnabled` int DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE `userPreferences` ADD `autoLightingEnabled` int DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE `userPreferences` ADD `latitude` varchar(20) DEFAULT '1.3521';--> statement-breakpoint
ALTER TABLE `userPreferences` ADD `longitude` varchar(20) DEFAULT '103.8198';--> statement-breakpoint
ALTER TABLE `userPreferences` ADD `occupancyDetection` int DEFAULT 1 NOT NULL;