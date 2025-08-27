import { AppDataSource } from "../data-source.js";
import { Role, Permission } from "../database/models/index.js";
import { Repository } from "typeorm";

class RoleService {
    private roleRepository: Repository<Role>;
    private permissionRepository: Repository<Permission>;

    constructor() {
        this.roleRepository = AppDataSource.getRepository(Role);
        this.permissionRepository = AppDataSource.getRepository(Permission);
    }

    async createRole(roleData: Partial<Role>): Promise<Role> {
        const role = this.roleRepository.create(roleData);
        return await this.roleRepository.save(role);
    }

    async updateRole(roleData: Partial<Role>): Promise<Role> {
        if (!roleData.id) {
            throw new Error("Role ID is required for update");
        }

        const role = await this.roleRepository.findOne({ where: { id: roleData.id } });
        if (!role) {
            throw new Error("Role not found");
        }

        Object.assign(role, roleData);
        return await this.roleRepository.save(role);
    }

    async deleteRole(role: Partial<Role> | string): Promise<boolean> {
        const id = typeof role === 'string' ? role : role.id;
        if (!id) {
            throw new Error("Role ID is required");
        }

        const roleEntity = await this.roleRepository.findOne({ where: { id } });
        if (!roleEntity) {
            throw new Error("Role not found");
        }

        await this.roleRepository.softDelete(id);
        return true;
    }

    async getRole(id: string): Promise<Role | null> {
        return await this.roleRepository.findOne({
            where: { id },
            relations: ["users", "permissions"]
        });
    }

    async addPermission(roleId: string, permissionId: string): Promise<Role> {
        const role = await this.roleRepository.findOne({
            where: { id: roleId },
            relations: ["permissions"]
        });
        if (!role) {
            throw new Error("Role not found");
        }

        const permission = await this.permissionRepository.findOne({ where: { id: permissionId } });
        if (!permission) {
            throw new Error("Permission not found");
        }

        if (!role.permissions) {
            role.permissions = [];
        }

        // Check if permission already exists
        const existingPermission = role.permissions.find(p => p.id === permissionId);
        if (!existingPermission) {
            role.permissions.push(permission);
        }

        return await this.roleRepository.save(role);
    }

    async removePermission(roleId: string, permissionId: string): Promise<Role> {
        const role = await this.roleRepository.findOne({
            where: { id: roleId },
            relations: ["permissions"]
        });
        if (!role) {
            throw new Error("Role not found");
        }

        if (role.permissions) {
            role.permissions = role.permissions.filter(p => p.id !== permissionId);
        }

        return await this.roleRepository.save(role);
    }

    async getAllRoles(): Promise<Role[]> {
        return await this.roleRepository.find({
            relations: ["users", "permissions"]
        });
    }
}

export default RoleService;
