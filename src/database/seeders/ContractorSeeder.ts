import { AppDataSource } from "../../data-source.js";
import { Contractor } from "../models/contractor.model.js";
import type { Seeder } from "./Seeder.js";
import { User } from "../models/user.model.js";

export class ContractorSeeder implements Seeder {
    async run(): Promise<void> {
        const contractorRepository = AppDataSource.getRepository(Contractor);
        const userRepository = AppDataSource.getRepository(User);

        const users = await userRepository.find();
        const adminUser = users.find(user => user.email === "admin@example.com") as User;

        const contractors: Partial<Contractor>[] = [
            {
                name: "ABC Construction",
                email: "abc@construction.com",
                phoneNumber: "+1987654321",
                location: "123 Builder St, City, State",
                expertise: "General Construction",
                specialties: "Building",
                rating: 4.8,
                added_by: adminUser
            },
            {
                name: "XYZ Electrical",
                email: "xyz@electrical.com",
                phoneNumber: "+1987654322",
                location: "456 Electric Ave, City, State",
                expertise: "Electrical Services",
                specialties: "Wiring",
                rating: 4.2,
                added_by: adminUser
            },
            {
                name: "Plumbing Pros",
                email: "info@plumbingpros.com",
                phoneNumber: "+1987654323",
                location: "789 Pipe Rd, City, State",
                expertise: "Plumbing Services",
                specialties: "Plumbing",
                rating: 4.5,
                added_by: adminUser
            }
        ];

        for (const contractorData of contractors) {
            if (contractorData.email && contractorData.added_by) {
                const existingContractor = await contractorRepository.findOne({ where: { email: contractorData.email } });
                if (!existingContractor) {
                    const contractor = contractorRepository.create(contractorData);
                    await contractorRepository.save(contractor);
                    console.log(`Created contractor: ${contractor.name}`);
                }
            }
        }
    }
}
