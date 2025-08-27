import { AppDataSource } from "../data-source.js";
import { Permission, Role } from "../database/models/index.js";
import { Repository } from "typeorm";

class PermissionService {
    private permissionRepository: Repository<Permission>;
    private roleRepository: Repository<Role>;

    constructor() {
        this.permissionRepository = AppDataSource.getRepository(Permission);
        this.roleRepository = AppDataSource.getRepository(Role);
    }

    async createPermission(permissionData: Partial<Permission>): Promise<Permission> {
        const permission = this.permissionRepository.create(permissionData);
        return await this.permissionRepository.save(permission);
    }

    async updatePermission(permissionData: Partial<Permission>): Promise<Permission> {
        if (!permissionData.id) {
            throw new Error("Permission ID is required for update");
        }

        const permission = await this.permissionRepository.findOne({ where: { id: permissionData.id } });
        if (!permission) {
            throw new Error("Permission not found");
        }

        Object.assign(permission, permissionData);
        return await this.permissionRepository.save(permission);
    }

    async deletePermission(permission: Partial<Permission> | string): Promise<boolean> {
        const id = typeof permission === 'string' ? permission : permission.id;
        if (!id) {
            throw new Error("Permission ID is required");
        }

        const permissionEntity = await this.permissionRepository.findOne({ where: { id } });
        if (!permissionEntity) {
            throw new Error("Permission not found");
        }

        await this.permissionRepository.softDelete(id);
        return true;
    }

    async getPermission(id: string): Promise<Permission | null> {
        return await this.permissionRepository.findOne({
            where: { id },
            relations: ["roles"]
        });
    }

    async addRole(permissionId: string, roleId: string): Promise<Permission> {
        const permission = await this.permissionRepository.findOne({
            where: { id: permissionId },
            relations: ["roles"]
        });
        if (!permission) {
            throw new Error("Permission not found");
        }

        const role = await this.roleRepository.findOne({ where: { id: roleId } });
        if (!role) {
            throw new Error("Role not found");
        }

        if (!permission.roles) {
            permission.roles = [];
        }

        // Check if role already exists
        const existingRole = permission.roles.find(r => r.id === roleId);
        if (!existingRole) {
            permission.roles.push(role);
        }

        return await this.permissionRepository.save(permission);
    }

    async removeRole(permissionId: string, roleId: string): Promise<Permission> {
        const permission = await this.permissionRepository.findOne({
            where: { id: permissionId },
            relations: ["roles"]
        });
        if (!permission) {
            throw new Error("Permission not found");
        }

        if (permission.roles) {
            permission.roles = permission.roles.filter(r => r.id !== roleId);
        }

        return await this.permissionRepository.save(permission);
    }

    async getPermissionsByRole(roleId: string): Promise<Permission[]> {
        const role = await this.roleRepository.findOne({
            where: { id: roleId },
            relations: ["permissions"]
        });

        if (!role) {
            throw new Error("Role not found");
        }

        return role.permissions || [];
    }

    async getAllPermissions(): Promise<Permission[]> {
        return await this.permissionRepository.find({
            relations: ["roles"]
        });
    }
}

export default PermissionService;
