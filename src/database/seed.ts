#!/usr/bin/env node

import { DatabaseSeeder } from "./seeders/index.js";

async function main() {
    try {
        // Only run if this file is executed directly, not imported
        const isDirectExecution = process.argv[1]?.endsWith('seed.js') ||
            process.argv[1]?.endsWith('seed.ts');

        // Also check for explicit seed flags
        const shouldSeed = process.env.RUN_SEEDS === 'true' ||
            process.argv.includes('--seed');


        if (!isDirectExecution && !shouldSeed) {
            console.log("Seed script loaded but not executed (use --seed flag or run directly)");
            return;
        }
        console.log("Starting database seeding...");
        const seeder = new DatabaseSeeder();
        await seeder.run();
        console.log("Database seeding completed successfully!");
        process.exit(0);
    } catch (error) {
        console.error("Error during database seeding:", error);
        process.exit(1);
    }
}

main();
