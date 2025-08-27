import { AppDataSource } from "../../data-source.js";
import { Job } from "../models/job.model.js";
import type { Seeder } from "./Seeder.js";
import { User } from "../models/user.model.js";
import { Client } from "../models/client.model.js";

export class JobSeeder implements Seeder {
    async run(): Promise<void> {
        const jobRepository = AppDataSource.getRepository(Job);
        const userRepository = AppDataSource.getRepository(User);
        const clientRepository = AppDataSource.getRepository(Client);

        const users = await userRepository.find();
        const clients = await clientRepository.find() as Client[];
        const adminUser = users.find(user => user.email === "admin@example.com") as User;
        const sampleClient = clients[0] as Client;

        const jobs: Partial<Job>[] = [
            {
                title: "Phone Screen Repair",
                description: "Replace broken screen on iPhone 12",
                slug: "phone-screen-repair",
                status: "completed",
                priority: "high",
                due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
                added_by: adminUser,
                client: sampleClient
            },
            {
                title: "Battery Replacement",
                description: "Replace battery on Samsung Galaxy S21",
                slug: "battery-replacement",
                status: "in-progress",
                priority: "medium",
                due_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
                added_by: adminUser,
                client: sampleClient
            },
            {
                title: "Charging Port Fix",
                description: "Repair faulty charging port on Google Pixel",
                slug: "charging-port-fix",
                status: "pending",
                priority: "low",
                due_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
                added_by: adminUser,
                client: sampleClient
            }
        ];

        for (const jobData of jobs) {
            if (jobData.title && jobData.added_by && jobData.client) {
                const existingJob = await jobRepository.findOne({ where: { title: jobData.title } });
                if (!existingJob) {
                    const job = jobRepository.create(jobData);
                    await jobRepository.save(job);
                    console.log(`Created job: ${job.title}`);
                }
            }
        }
    }
}
