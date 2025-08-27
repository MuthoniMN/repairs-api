import { AppDataSource } from "../../data-source.js";
import { Invite } from "../models/invite.model.js";
import type { Seeder } from "./Seeder.js";
import { Role } from "../models/role.model.js";

export class InviteSeeder implements Seeder {
    async run(): Promise<void> {
        const inviteRepository = AppDataSource.getRepository(Invite);
        const roleRepository = AppDataSource.getRepository(Role);

        const roles = await roleRepository.find();

        const invites = [
            {
                email: "invite1@example.com",
                token: "token1",
                expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 1 day from now
                role: roles.find(role => role.title === "admin"),
                used: false
            },
            {
                email: "invite2@example.com",
                token: "token2",
                expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 1 day from now
                role: roles.find(role => role.title === "manager"),
                used: false
            },
            {
                email: "invite3@example.com",
                token: "token3",
                expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 1 day from now
                role: roles.find(role => role.title === "technician"),
                used: false
            }
        ];

        for (const inviteData of invites) {
            const existingInvite = await inviteRepository.findOne({ where: { email: inviteData.email } });
            if (!existingInvite && inviteData.role) {
                const invite = inviteRepository.create(inviteData as Invite);
                await inviteRepository.save(invite);
                console.log(`Created invite: ${invite.email}`);
            }
        }
    }
}
