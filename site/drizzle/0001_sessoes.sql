CREATE TABLE `sessoes` (
	`digest` text PRIMARY KEY NOT NULL,
	`expira` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `tentativas` (
	`origem` text PRIMARY KEY NOT NULL,
	`total` integer NOT NULL,
	`ate` integer NOT NULL
);
