import { AppDataSource } from "../../data-source.js";
import { Company } from "../models/company.model.js";
import { ContactInfo } from "../models/contactInfo.model.js";
import type { Seeder } from "./Seeder.js";

export class CompanySeeder implements Seeder {
    async run(): Promise<void> {
        const companyRepository = AppDataSource.getRepository(Company);
        const contactInfoRepository = AppDataSource.getRepository(ContactInfo);

        const companies = [
            {
                companyName: "Tech Repairs Inc.",
                location: "123 Tech Street, Tech City",
                contactInfo: {
                    phoneNumber: "+1123456789",
                    email: "info@techrepairs.com"
                }
            },
            {
                companyName: "Mobile Fix Solutions",
                location: "456 Mobile Ave, Phone City",
                contactInfo: {
                    phoneNumber: "+1123456790",
                    email: "contact@mobilefix.com"
                }
            }
        ];

        for (const companyData of companies) {
            const existingCompany = await companyRepository.findOne({ where: { companyName: companyData.companyName } });
            if (!existingCompany) {
                const company = companyRepository.create({
                    companyName: companyData.companyName,
                    location: companyData.location
                });
                await companyRepository.save(company);
                console.log(`Created company: ${company.companyName}`);

                // Create contact info
                const contactInfo = contactInfoRepository.create({
                    ...companyData.contactInfo,
                    company: company
                });
                await contactInfoRepository.save(contactInfo);
                console.log(`Created contact info for: ${company.companyName}`);
            }
        }
    }
}
