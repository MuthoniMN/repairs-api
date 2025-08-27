import { AppDataSource } from "../../data-source.js";
import { Permission } from "../models/permission.model.js";
import type { Seeder } from "./Seeder.js";

export class PermissionSeeder implements Seeder {
    async run(): Promise<void> {
        const permissionRepository = AppDataSource.getRepository(Permission);

        const permissions = [
            { title: "create_job_card", description: "Permission to create job cards" },
            { title: "view_job_card", description: "Permission to view job cards" },
            { title: "update_job_card", description: "Permission to update job cards" },
            { title: "delete_job_card", description: "Permission to delete job cards" },
            { title: "manage_users", description: "Permission to manage users" },
            { title: "manage_roles", description: "Permission to manage roles" },
            { title: "manage_permissions", description: "Permission to manage permissions" },
        ];

        for (const permissionData of permissions) {
            const existingPermission = await permissionRepository.findOne({ where: { title: permissionData.title } });
            if (!existingPermission) {
                const permission = permissionRepository.create(permissionData);
                await permissionRepository.save(permission);
                console.log(`Created permission: ${permission.title}`);
            }
        }
    }
}
