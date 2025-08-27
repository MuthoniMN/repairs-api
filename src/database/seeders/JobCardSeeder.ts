import { AppDataSource } from "../../data-source.js";
import { JobCard } from "../models/jobCard.model.js";
import type { Seeder } from "./Seeder.js";
import { User } from "../models/user.model.js";
import { Job } from "../models/job.model.js";
import { Contractor } from "../models/contractor.model.js";

export class JobCardSeeder implements Seeder {
    async run(): Promise<void> {
        const jobCardRepository = AppDataSource.getRepository(JobCard);
        const userRepository = AppDataSource.getRepository(User);
        const jobRepository = AppDataSource.getRepository(Job);
        const contractorRepository = AppDataSource.getRepository(Contractor);

        const users = await userRepository.find();
        const jobs = await jobRepository.find();
        const contractors = await contractorRepository.find();

        const adminUser = users.find(user => user.email === "admin@example.com") as User;
        const sampleJob = jobs[0] as Job;
        const sampleContractor = contractors[0] as Contractor;

        const jobCards: Partial<JobCard>[] = [
            {
                title: "iPhone 12 Screen Replacement",
                description: "Complete screen replacement for iPhone 12",
                slug: "iphone-12-screen-replacement",
                status: "completed",
                price: 199.99,
                jobs: sampleJob,
                logged_by: adminUser,
                contractor: sampleContractor
            },
            {
                title: "Samsung Battery Replacement",
                description: "Battery replacement for Samsung Galaxy S21",
                slug: "samsung-battery-replacement",
                status: "in-progress",
                price: 79.99,
                jobs: sampleJob,
                logged_by: adminUser,
                contractor: sampleContractor
            },
            {
                title: "Google Pixel Charging Port",
                slug: "google-pixel-charging-port",
                status: "pending",
                price: 49.99,
                jobs: sampleJob,
                logged_by: adminUser,
                contractor: sampleContractor
            }
        ];

        for (const jobCardData of jobCards) {
            if (jobCardData.title && jobCardData.logged_by && jobCardData.jobs && jobCardData.contractor) {
                const existingJobCard = await jobCardRepository.findOne({ where: { title: jobCardData.title } });
                if (!existingJobCard) {
                    const jobCard = jobCardRepository.create(jobCardData);
                    await jobCardRepository.save(jobCard);
                    console.log(`Created job card: ${jobCard.title}`);
                }
            }
        }
    }
}
