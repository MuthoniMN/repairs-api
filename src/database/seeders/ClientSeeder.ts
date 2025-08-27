import { AppDataSource } from "../../data-source.js";
import { Client } from "../models/client.model.js";
import type { Seeder } from "./Seeder.js";
import { User } from "../models/user.model.js";

export class ClientSeeder implements Seeder {
    async run(): Promise<void> {
        const clientRepository = AppDataSource.getRepository(Client);
        const userRepository = AppDataSource.getRepository(User);

        const users = await userRepository.find();
        const adminUser: User = users.find(user => user.email === "admin@example.com") as User;

        const clients: Partial<Client>[] = [
            {
                name: "John Doe",
                email: "john.doe@example.com",
                phoneNumber: "+1234567801",
                location: "123 Main St, City, State",
                added_by: adminUser
            },
            {
                name: "Jane Smith",
                email: "jane.smith@example.com",
                phoneNumber: "+1234567802",
                location: "456 Oak Ave, City, State",
                added_by: adminUser
            },
            {
                name: "Bob Johnson",
                email: "bob.johnson@example.com",
                phoneNumber: "+1234567803",
                location: "789 Pine Rd, City, State",
                added_by: adminUser
            }
        ];

        for (const clientData of clients) {
            if (clientData.email && clientData.added_by) {
                const existingClient = await clientRepository.findOne({ where: { email: clientData.email } });
                if (!existingClient) {
                    const client = clientRepository.create(clientData);
                    await clientRepository.save(client);
                    console.log(`Created client: ${client.name}`);
                }
            }
        }
    }
}
