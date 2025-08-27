import { AppDataSource } from "../../data-source.js";
import { User } from "../models/user.model.js";
import type { Seeder } from "./Seeder.js";
import { Role } from "../models/role.model.js";

export class UserSeeder implements Seeder {
    async run(): Promise<void> {
        const userRepository = AppDataSource.getRepository(User);
        const roleRepository = AppDataSource.getRepository(Role);

        const roles = await roleRepository.find();

        const users = [
            {
                name: "Admin User",
                email: "admin@example.com",
                phoneNumber: "+1234567890",
                password: "admin123",
                role: roles.find(role => role.title === "admin")
            },
            {
                name: "Manager User",
                email: "manager@example.com",
                phoneNumber: "+1234567891",
                password: "manager123",
                role: roles.find(role => role.title === "manager")
            },
            {
                name: "Technician User",
                email: "technician@example.com",
                phoneNumber: "+1234567892",
                password: "technician123",
                role: roles.find(role => role.title === "technician")
            },
            {
                name: "Customer User",
                email: "customer@example.com",
                phoneNumber: "+1234567893",
                password: "customer123",
                role: roles.find(role => role.title === "customer")
            }
        ];

        for (const userData of users) {
            const existingUser = await userRepository.findOne({ where: { email: userData.email } });
            if (!existingUser && userData.role) {
                const user = userRepository.create(userData as User);
                await userRepository.save(user);
                console.log(`Created user: ${user.name}`);
            }
        }
    }
}
