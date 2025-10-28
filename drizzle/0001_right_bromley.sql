CREATE TABLE `agentDecisions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`timestamp` timestamp NOT NULL DEFAULT (now()),
	`agentType` varchar(50) NOT NULL,
	`decision` text NOT NULL,
	`reasoning` text,
	`outcome` varchar(50),
	`deviceId` int,
	CONSTRAINT `agentDecisions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `devices` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`type` enum('aircon','light','kettle','vacuum','blinds','other') NOT NULL,
	`powerRating` int NOT NULL,
	`status` enum('on','off','scheduled','offline') NOT NULL DEFAULT 'off',
	`location` varchar(255),
	`mqttTopic` varchar(255),
	`isSimulated` int NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `devices_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `energyConsumption` (
	`id` int AUTO_INCREMENT NOT NULL,
	`deviceId` int NOT NULL,
	`timestamp` timestamp NOT NULL DEFAULT (now()),
	`powerUsage` int NOT NULL,
	`cost` int NOT NULL,
	`agentControlled` int NOT NULL DEFAULT 0,
	CONSTRAINT `energyConsumption_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `schedules` (
	`id` int AUTO_INCREMENT NOT NULL,
	`deviceId` int NOT NULL,
	`action` enum('on','off') NOT NULL,
	`scheduledTime` varchar(5) NOT NULL,
	`daysOfWeek` text NOT NULL,
	`enabled` int NOT NULL DEFAULT 1,
	`createdBy` enum('user','ai_agent') NOT NULL DEFAULT 'user',
	`optimizationScore` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `schedules_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `userPreferences` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`peakHourRate` int NOT NULL DEFAULT 30,
	`offPeakHourRate` int NOT NULL DEFAULT 15,
	`peakHoursStart` varchar(5) NOT NULL DEFAULT '18:00',
	`peakHoursEnd` varchar(5) NOT NULL DEFAULT '22:00',
	`autoOptimization` int NOT NULL DEFAULT 1,
	`comfortPriority` int NOT NULL DEFAULT 50,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `userPreferences_id` PRIMARY KEY(`id`),
	CONSTRAINT `userPreferences_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
ALTER TABLE `agentDecisions` ADD CONSTRAINT `agentDecisions_deviceId_devices_id_fk` FOREIGN KEY (`deviceId`) REFERENCES `devices`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `devices` ADD CONSTRAINT `devices_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `energyConsumption` ADD CONSTRAINT `energyConsumption_deviceId_devices_id_fk` FOREIGN KEY (`deviceId`) REFERENCES `devices`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `schedules` ADD CONSTRAINT `schedules_deviceId_devices_id_fk` FOREIGN KEY (`deviceId`) REFERENCES `devices`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `userPreferences` ADD CONSTRAINT `userPreferences_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;