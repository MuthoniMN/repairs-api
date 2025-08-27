import { AppDataSource } from "../../data-source.js";
import { Supplier } from "../models/supplier.model.js";
import type { Seeder } from "./Seeder.js";
import { User } from "../models/user.model.js";

export class SupplierSeeder implements Seeder {
    async run(): Promise<void> {
        const supplierRepository = AppDataSource.getRepository(Supplier);
        const userRepository = AppDataSource.getRepository(User);

        const users = await userRepository.find();
        const adminUser = users.find(user => user.email === "admin@example.com") as User;

        const suppliers: Partial<Supplier>[] = [
            {
                company: "TechParts Supplier",
                email: "techparts@example.com",
                phoneNumber: "+12345678901",
                location: "123 Supplier Street, Tech City",
                leadTime: 7,
                added_by: adminUser
            },
            {
                company: "PowerCell Distributors",
                email: "powercell@example.com",
                phoneNumber: "+12345678902",
                location: "456 Battery Avenue, Power City",
                leadTime: 5,
                added_by: adminUser
            },
            {
                company: "Component World",
                email: "component@example.com",
                phoneNumber: "+12345678903",
                location: "789 Component Blvd, Electronics City",
                leadTime: 3,
                added_by: adminUser
            }
        ];

        for (const supplierData of suppliers) {
            if (supplierData.company) {
                const existingSupplier = await supplierRepository.createQueryBuilder()
                    .where("Supplier.email = :email", { email: supplierData.email })
                    .orWhere("Supplier.phoneNumber = :phone", { phone: supplierData.phoneNumber })
                    .getMany();
                if (existingSupplier.length === 0) {
                    const supplier = supplierRepository.create(supplierData);
                    await supplierRepository.save(supplier);
                    console.log(`Created supplier: ${supplier.company}`);
                }
            }
        }
    }
}
