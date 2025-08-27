import { AppDataSource } from "../../data-source.js";
import { Invoice } from "../models/invoice.model.js";
import type { Seeder } from "./Seeder.js";
import { User } from "../models/user.model.js";
import { Job } from "../models/job.model.js";

export class InvoiceSeeder implements Seeder {
    async run(): Promise<void> {
        const invoiceRepository = AppDataSource.getRepository(Invoice);
        const userRepository = AppDataSource.getRepository(User);
        const jobRepository = AppDataSource.getRepository(Job);

        const users = await userRepository.find();
        const jobs = await jobRepository.find();

        const adminUser = users.find(user => user.email === "admin@example.com") as User;
        const sampleJob = jobs[0] as Job;

        const invoices: Partial<Invoice>[] = [
            {
                title: "Screen Repair Invoice",
                description: "Invoice for iPhone 12 screen replacement",
                slug: "screen-repair-invoice-001",
                issued_on: new Date(),
                last_paid_on: new Date(),
                tax: 20,
                total: 219.99,
                status: "settled" as any,
                job: sampleJob,
                generated_by: adminUser
            },
            {
                title: "Battery Replacement Invoice",
                description: "Invoice for Samsung battery replacement",
                slug: "battery-replacement-invoice-002",
                issued_on: new Date(),
                last_paid_on: new Date(),
                tax: 15,
                total: 94.99,
                status: "partially-paid" as any,
                job: sampleJob,
                generated_by: adminUser
            },
            {
                title: "Charging Port Repair Invoice",
                description: "Invoice for Google Pixel charging port repair",
                slug: "charging-port-invoice-003",
                issued_on: new Date(),
                last_paid_on: new Date(),
                tax: 10,
                total: 59.99,
                status: "pending" as any,
                job: sampleJob,
                generated_by: adminUser
            }
        ];

        for (const invoiceData of invoices) {
            if (invoiceData.title && invoiceData.generated_by && invoiceData.job) {
                const existingInvoice = await invoiceRepository.findOne({ where: { title: invoiceData.title } });
                if (!existingInvoice) {
                    const invoice = invoiceRepository.create(invoiceData);
                    await invoiceRepository.save(invoice);
                    console.log(`Created invoice: ${invoice.title}`);
                }
            }
        }
    }
}
