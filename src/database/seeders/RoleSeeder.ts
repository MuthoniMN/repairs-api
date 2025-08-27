import { AppDataSource } from "../../data-source.js";
import { Role } from "../models/role.model.js";
import type { Seeder } from "./Seeder.js";

export class RoleSeeder implements Seeder {
    async run(): Promise<void> {
        const roleRepository = AppDataSource.getRepository(Role);

        const roles = [
            {
                title: "admin",
                description: "Administrator with full access"
            },
            {
                title: "manager",
                description: "Manager with limited administrative access"
            },
            {
                title: "technician",
                description: "Technician who performs repairs"
            },
            {
                title: "customer",
                description: "Regular customer"
            }
        ];

        for (const roleData of roles) {
            const existingRole = await roleRepository.findOne({ where: { title: roleData.title } });
            if (!existingRole) {
                const role = roleRepository.create(roleData);
                await roleRepository.save(role);
                console.log(`Created role: ${role.title}`);
            }
        }
    }
}
